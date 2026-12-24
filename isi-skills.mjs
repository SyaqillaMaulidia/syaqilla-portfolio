import {PrismaClient} from "@prisma/client";
const db=new PrismaClient();
const rows=[];
function group(category,names,icons){
const keys=icons.split(" ");
names.split("|").forEach((name,i)=>rows.push({name,category,icon:keys[i],position:i+1,published:true}));
}
group("technical","HTML|CSS|JavaScript|TypeScript|React|Next.js|Flutter|Dart|Node.js|Firebase|MongoDB|Git|GitLab","html5 css javascript typescript react nextdotjs flutter dart nodedotjs firebase mongodb git gitlab");
group("office","Microsoft Word|Excel|PowerPoint|Google Docs|Google Sheets|SPSS","word excel powerpoint googledocs googlesheets spss");
group("professional","Administrative Management|Data Validation|Document Management|Data Entry|Communication|Teamwork|Time Management|Problem Solving","administration validation documents dataentry communication teamwork time solving");
const normalize=s=>s.toLowerCase().replace(/[^a-z0-9]/g,"").replace(/^(microsoft|ms)(word|excel|powerpoint)$/,"$2").replace(/^html5$/,"html").replace(/^css3$/,"css").replace(/^reactjs$/,"react");
try{
await db.$transaction(async tx=>{
const existing=await tx.skill.findMany();
for(const row of rows){
 const match=existing.find(e=>e.name===row.name)??existing.find(e=>normalize(e.name)===normalize(row.name));
 if(match)await tx.skill.update({where:{id:match.id},data:row});
 else await tx.skill.create({data:row});
}
},{timeout:30000});
console.log("27 skill siap. Skill lain tetap tersimpan.");
}finally{await db.$disconnect()}
