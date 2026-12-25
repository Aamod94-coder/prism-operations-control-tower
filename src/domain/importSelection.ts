interface ImportFile { name:string; size:number; text():Promise<string> }
export function createImportSelection() {
 const values:(string|null)[]=[null,null,null];
 const generations=[0,0,0];
 const names=['','',''];
 return {
  contents:()=>[...values],
  filenames:()=>[...names],
  async select(i:number,file?:ImportFile) {
   const generation=++generations[i];
   values[i]=null; names[i]=file?.name??'';
   if (!file) return null;
   if (file.size>2_000_000) return 'File exceeds 2 MB.';
   try {
    const text=await file.text();
    if (generation===generations[i]) values[i]=text;
   } catch {
    if (generation===generations[i]) return 'Unable to read file.';
   }
   return null;
  }
 };
}
