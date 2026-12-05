export class EditorError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

function text(value, label, {required = false, max = 5000} = {}) {
  if (typeof value !== 'string' || value.length > max) throw new EditorError(422,`${label}的格式或长度不正确。`);
  const result = value.trim();
  if (required && !result) throw new EditorError(422,`${label}不能为空。`);
  return result;
}
function list(value, label, max = 60) {
  if (!Array.isArray(value) || value.length > max) throw new EditorError(422,`${label}条目过多或格式不正确。`);
  return value.map(item => text(item,label,{required:true,max:5000}));
}
function webUrl(value,label,required = false) {
  if ((value === null || value === '') && !required) return null;
  const result = text(value,label,{required,max:2000});
  try { if (!['https:','http:'].includes(new URL(result).protocol)) throw new Error(); }
  catch { throw new EditorError(422,`${label}需要完整的 https:// 或 http:// 链接。`); }
  return result;
}

export function validateContent(input, previous) {
  if (!input || typeof input !== 'object' || !input.profile || !Array.isArray(input.experience) || !Array.isArray(input.skills)) throw new EditorError(422,'网站内容格式不正确。');
  const p = input.profile;
  const ed = p.education;
  if (!ed || typeof ed !== 'object') throw new EditorError(422,'教育信息格式不正确。');
  if (p.resumePath !== previous.profile.resumePath || p.resumeViewerPath !== previous.profile.resumeViewerPath) throw new EditorError(422,'简历文件路径不能通过文字编辑模式更改。');
  const email = text(p.email,'邮箱',{required:true,max:254});
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new EditorError(422,'请输入有效的邮箱地址。');
  const profile = {
    ...previous.profile,
    name:text(p.name,'姓名',{required:true,max:160}),
    headline:text(p.headline,'专业简介',{required:true,max:300}),
    introduction:text(p.introduction,'个人介绍',{max:5000}),
    location:text(p.location,'所在地',{max:200}),
    email,
    github:webUrl(p.github,'GitHub',true),
    linkedin:webUrl(p.linkedin,'LinkedIn'),
    education:{
      school:text(ed.school,'学校',{required:true,max:300}),
      degree:text(ed.degree,'学位 / 专业',{required:true,max:500}),
      graduation:text(ed.graduation,'毕业时间',{max:200}),
      gpa:text(ed.gpa,'GPA',{max:100}),
      coursework:list(ed.coursework,'课程',50),
    },
  };
  if (input.experience.length > 30 || input.skills.length > 20) throw new EditorError(422,'经历或技能分组数量过多。');
  const ids = new Set();
  const experience = input.experience.map((entry,index) => {
    const label = `第 ${index+1} 段经历`;
    if (!entry || !/^[a-z][a-z0-9-]{0,79}$/.test(entry.id || '') || ids.has(entry.id)) throw new EditorError(422,'经历标识无效或重复。');
    ids.add(entry.id);
    return {
      id:entry.id,
      company:text(entry.company,`${label}的公司名称`,{required:true,max:300}),
      role:text(entry.role,`${label}的职位`,{required:true,max:300}),
      dates:text(entry.dates,`${label}的起止时间`,{required:true,max:200}),
      categories:list(entry.categories || [],'经历分类',12),
      summary:text(entry.summary,`${label}的概述`,{max:3000}),
      bullets:list(entry.bullets,`${label}的成果`,40),
      stack:list(entry.stack,`${label}的工具`,50),
    };
  });
  const skills = input.skills.map((group,index) => {
    if (!Array.isArray(group) || group.length !== 3) throw new EditorError(422,'技能分组格式不正确。');
    return [text(group[0],`技能标识 ${index+1}`,{required:true,max:80}),text(group[1],'技能分组名称',{required:true,max:200}),list(group[2],'技能',80)];
  });
  return {profile,experience,skills};
}

