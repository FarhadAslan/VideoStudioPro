// ChatGPT as the second engine: OpenAI's own Codex CLI, signed in with a ChatGPT account or an OpenAI API key.
// `reader` turns its JSON events into the shape of Claude Code's stream-json, so runAgent handles both the same way.
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';

// our own CODEX_HOME: the user's own Codex settings, MCP servers and sign-in are never touched or used
const SETTINGS = `# video-studio 1
project_doc_fallback_filenames = ["CLAUDE.md"]
project_doc_max_bytes = 200000
model_auto_compact_token_limit = 200000
web_search = "live"
check_for_update_on_startup = false
[shell_environment_policy]
inherit = "all"
exclude = ["CODEX_API_KEY", "OPENAI_API_KEY"]
[agents]
enabled = false
[analytics]
enabled = false
[features]
apps = false
plugins = false
image_generation = false
browser_use = false
computer_use = false
goals = false
memories = false
`;
export const codexNote = bash => `The task texts and skills were written for another agent. Read them this way:
- "Load the skill X with the Skill tool" = read .claude/skills/X/SKILL.md in full, then the files it tells you to read. Ignore every other skill list.
- "Read" = a shell command (cat, sed -n) for text and view_image for pictures. "Grep"/"Glob" = rg. "Write"/"Edit" = apply_patch. "WebSearch"/"WebFetch" = web search.
- All commands in the skills are Bash: run every command with shell "${bash}", never PowerShell.
- A command still running after 30 s returns a session_id: keep waiting for it with write_stdin (empty chars, the longest yield time) until it ends. Never start it twice.
- If the rules give you no Bash, use the shell only to read and search files.
- Nobody can answer questions: decide yourself and finish the task in this turn. Work only inside the current folder.`;

export function makeCodex({ RUNTIME, DATA, runtimeEnv }) {
  const home = path.join(DATA, 'codex'), root = path.join(RUNTIME, 'codex'), marker = path.join(root, 'installed');
  const exe = path.join(root, 'node_modules', '@openai', 'codex-win32-x64', 'vendor', 'x86_64-pc-windows-msvc', 'bin', 'codex.exe');
  const bash = path.join(RUNTIME, 'git', 'bin', 'bash.exe').replace(/\\/g, '/');
  let installing = null, login = null, error = '';
  const installed = () => fs.existsSync(marker) && fs.existsSync(exe);
  function env(key) {
    fs.mkdirSync(home, { recursive: true });
    const f = path.join(home, 'config.toml'), head = SETTINGS.split('\n')[0];
    if (!fs.existsSync(f) || !fs.readFileSync(f, 'utf8').startsWith(head)) fs.writeFileSync(f, SETTINGS);
    return { ...runtimeEnv(), CODEX_HOME: home, ...(key ? { CODEX_API_KEY: key } : {}) };
  }
  // installed on first use: most users stay with Claude and should not download it
  function install() {
    if (installed()) return Promise.resolve();
    return installing ||= new Promise((resolve, reject) => {
      error = ''; fs.mkdirSync(root, { recursive: true });
      const npm = path.join(RUNTIME, 'node', 'node_modules', 'npm', 'bin', 'npm-cli.js');
      const c = spawn(process.execPath, [npm, 'install', '--prefix', root, '--no-audit', '--no-fund', '@openai/codex@latest'], { cwd: root, env: runtimeEnv(), windowsHide: true });
      let out = ''; for (const s of [c.stdout, c.stderr]) s.on('data', d => { out = (out + d).slice(-2000); });
      c.on('error', e => { out += e.message; });
      c.on('close', code => {
        installing = null;
        if (code === 0 && fs.existsSync(exe)) { fs.writeFileSync(marker, new Date().toISOString()); return resolve(); }
        reject(new Error(error = 'ChatGPT proqramı yüklənmədi. İnterneti və disk yerini yoxla. ' + out.trim().split('\n').slice(-2).join(' ').slice(0, 200)));
      });
    });
  }
  function status() {
    const s = { installed: installed(), installing: !!installing, waiting: !!login, loggedIn: false, error };
    if (s.installed) s.loggedIn = spawnSync(exe, ['login', 'status'], { env: env(), timeout: 30000, windowsHide: true }).status === 0;
    return s;
  }
  // OpenAI's own sign-in: the browser opens chatgpt.com, the program never sees the password
  async function connect() {
    await install();
    login?.kill(); error = '';
    const c = login = spawn(exe, ['login'], { env: env(), windowsHide: true, timeout: 600000 });
    let out = ''; for (const s of [c.stdout, c.stderr]) s.on('data', d => { out = (out + d).slice(-2000); });
    c.on('error', e => { out += e.message; });
    c.on('close', code => { if (login !== c) return; login = null; if (code) error = 'ChatGPT girişi tamamlanmadı. Yenidən cəhd et. ' + (out.match(/^Error.*$/mi)?.[0] || '').slice(0, 200); });
  }
  const logout = () => { login?.kill(); login = null; if (installed()) spawnSync(exe, ['logout'], { env: env(), timeout: 30000, windowsHide: true }); };

  // system: extra instructions; session: resume it; images: files for the first message; look: only judge, no tools
  function args({ system = '', session = '', effort = '', images = [], look = false, web = true }) {
    // -i takes every value up to the next flag, so it never stands right before the prompt
    return ['exec', ...(session ? ['resume'] : []), ...images.flatMap(f => ['-i', f]), '--json', '--skip-git-repo-check',
      ...(look ? ['--ephemeral', '--disable', 'shell_tool'] : ['--dangerously-bypass-approvals-and-sandbox']),
      ...(system ? ['-c', 'developer_instructions=' + JSON.stringify(system)] : []),
      ...(effort ? ['-c', `model_reasoning_effort="${effort}"`] : []),
      ...(web ? [] : ['-c', 'web_search="disabled"']),
      ...(session ? [session] : []), '-'];
  }

  // the session's own log: one token_count record per model call
  function sessionFile(id) {
    if (!/^[\w-]{8,}$/.test(id || '')) return '';
    try { const f = fs.readdirSync(path.join(home, 'sessions'), { recursive: true }).find(n => n.endsWith(id + '.jsonl')); return f ? path.join(home, 'sessions', f) : ''; } catch { return ''; }
  }
  function calls(id) {
    const f = sessionFile(id), list = []; if (!f) return list;
    let total = -1;
    for (const l of fs.readFileSync(f, 'utf8').split('\n')) {
      if (!l.includes('"token_count"')) continue;
      let i; try { i = JSON.parse(l).payload?.info; } catch { continue; }
      if (!i?.last_token_usage || i.total_token_usage.total_tokens === total) continue;   // the same call reported again
      total = i.total_token_usage.total_tokens; list.push(i.last_token_usage);
    }
    return list;
  }
  const contextSize = id => calls(id).at(-1)?.input_tokens || 0;

  function reader(session = '') {
    let id = session, seen = calls(session).length, text = '', failed = '', done = false;
    const usage = u => ({ input_tokens: Math.max(0, (u.input_tokens || 0) - (u.cached_input_tokens || 0) - (u.cache_write_input_tokens || 0)),
      cache_read_input_tokens: u.cached_input_tokens || 0, cache_creation_input_tokens: u.cache_write_input_tokens || 0, output_tokens: u.output_tokens || 0 });
    const say = (content, u, n = 0) => ({ type: 'assistant', message: { content, ...(u ? { id: id + ':' + n, usage: usage(u) } : {}) } });
    const newCalls = () => { const all = calls(id), from = seen; seen = Math.max(seen, all.length); return all.slice(from).map((u, i) => say([], u, from + i)); };
    const tool = (name, input) => say([{ type: 'tool_use', name, input }]);
    return {
      event(m) {
        const it = m.item || {};
        if (m.type === 'thread.started') { id = m.thread_id; return [{ type: 'system', subtype: 'init', session_id: id }]; }
        if (m.type === 'error') { failed = m.message || failed; return []; }
        if (m.type === 'item.started') {
          // `"C:\...\bash.exe" -lc 'cmd'` -> cmd
          if (it.type === 'command_execution') return [tool('Bash', { command: String(it.command || '').replace(/^("[^"]*"|\S+)\s+-(lc|c|Command|NoProfile -Command)\s+/, '').replace(/^(['"])([\s\S]*)\1$/, '$2') })];
          if (it.type === 'file_change') return (it.changes || []).map(c => tool(c.kind === 'add' ? 'Write' : 'Edit', { file_path: c.path }));
          if (it.type === 'tool_call' && it.tool === 'view_image') return [tool('view_image', {})];
          return [];
        }
        if (m.type === 'item.completed') {
          if (it.type === 'agent_message') { text = it.text || ''; return [say([{ type: 'text', text }]), ...newCalls()]; }
          if (it.type === 'web_search') return [tool('WebSearch', { query: it.query || '' })];
          return it.type === 'command_execution' ? newCalls() : [];
        }
        if (m.type === 'turn.completed') { done = true; const c = newCalls(); return [...(c.length || seen ? c : [say([], m.usage || {})]), { type: 'result', subtype: 'success', result: text }]; }
        if (m.type === 'turn.failed') { done = true; return [...newCalls(), { type: 'result', subtype: 'error', is_error: true, result: m.error?.message || failed || 'ChatGPT xətası' }]; }
        return [];
      },
      // the process ended without a finished turn
      end: () => (done ? [] : [...newCalls(), ...(failed ? [{ type: 'result', subtype: 'error', is_error: true, result: failed }] : [])]),
    };
  }

  // one question without a session (YouTube texts)
  function ask(input, { image = '', cwd, key = '', timeout = 240000 } = {}) {
    return new Promise((resolve, reject) => {
      const c = spawn(exe, args({ look: true, web: false, effort: 'low', images: image ? [image] : [] }), { cwd, env: env(key), windowsHide: true, timeout, stdio: ['pipe', 'pipe', 'ignore'] });
      const r = reader(); let buf = '', result = null;
      const take = l => { if (l.startsWith('{')) try { for (const m of r.event(JSON.parse(l))) if (m.type === 'result') result = m; } catch { } };
      c.stdout.setEncoding('utf8'); c.stdout.on('data', d => { buf += d; const l = buf.split('\n'); buf = l.pop(); l.forEach(take); });
      c.stdin.on('error', () => { }); c.on('error', reject);
      c.on('close', () => { take(buf); result && !result.is_error ? resolve(result.result) : reject(new Error('ChatGPT cavab vermədi. Ayarlarda girişi yoxla və ya əl ilə hazırla.')); });
      c.stdin.end((image ? path.basename(image) + ' is already attached to this message.\n' : '') + input);
    });
  }
  return { exe, bash, installed, install, status, connect, logout, env, args, contextSize, reader, ask };
}
