// Pure hooks used by both renderer and measurements. No browser globals here.
export const overrideCamera=(f:number,c:any)=>c;
export const overridePose=(id:string,f:number,p:any)=>p;
export function additionalChecks(f:number,api:any):string[]{return []}
