"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type DataRow = { id:number; name:string; category:string; country:string; quantity:number; source:string; date:string };
const seed: DataRow[] = [
  { id:1,name:"智能传感器 A12",category:"电子元件",country:"中国",quantity:8420,source:"华东供应链",date:"2026-08-15" },
  { id:2,name:"工业控制模块",category:"工业设备",country:"德国",quantity:6150,source:"欧盟贸易库",date:"2026-08-14" },
  { id:3,name:"精密连接器",category:"电子元件",country:"日本",quantity:5280,source:"亚太采购库",date:"2026-08-13" },
  { id:4,name:"医用过滤材料",category:"医疗耗材",country:"美国",quantity:4760,source:"北美数据源",date:"2026-08-12" },
  { id:5,name:"动力电池组件",category:"新能源",country:"韩国",quantity:3920,source:"亚太采购库",date:"2026-08-11" },
  { id:6,name:"工业控制模块",category:"工业设备",country:"中国",quantity:7340,source:"华东供应链",date:"2026-08-10" },
];
const nav = ["数据总览","数据上传","分类管理","国家对比","导出记录"];
function escapeCsv(value:string|number){ return `"${String(value).replaceAll('"','""')}"`; }

export default function Home(){
  const [rows,setRows]=useState(seed); const [active,setActive]=useState("数据总览");
  const [country,setCountry]=useState("全部国家"); const [category,setCategory]=useState("全部分类");
  const [query,setQuery]=useState(""); const [limit,setLimit]=useState(1000); const [notice,setNotice]=useState("");
  const inputRef=useRef<HTMLInputElement>(null);
  const countries=useMemo(()=>Array.from(new Set(rows.map(r=>r.country))),[rows]);
  const categories=useMemo(()=>Array.from(new Set(rows.map(r=>r.category))),[rows]);
  const filtered=useMemo(()=>rows.filter(r=>(country==="全部国家"||r.country===country)&&(category==="全部分类"||r.category===category)&&(!query||`${r.name}${r.source}`.toLowerCase().includes(query.toLowerCase()))),[rows,country,category,query]);
  const totals=useMemo(()=>{const map=new Map<string,number>();rows.forEach(r=>map.set(r.country,(map.get(r.country)||0)+r.quantity));return [...map.entries()].sort((a,b)=>b[1]-a[1]);},[rows]);
  const maxTotal=Math.max(...totals.map(i=>i[1]),1);
  useEffect(()=>{fetch("/api/records").then(response=>response.ok?response.json():null).then(data=>{if(data?.records?.length)setRows(data.records);}).catch(()=>undefined);},[]);
  async function handleUpload(file?:File){
    if(!file)return;
    try{
      setNotice("正在读取文件…");
      const XLSX=await import("xlsx");
      const workbook=XLSX.read(await file.arrayBuffer(),{type:"array",cellDates:true});
      const sheet=workbook.Sheets[workbook.SheetNames[0]];
      const raw=XLSX.utils.sheet_to_json<Record<string,unknown>>(sheet,{defval:""});
      const pick=(item:Record<string,unknown>,keys:string[])=>keys.map(key=>item[key]).find(value=>value!==undefined&&value!=="")??"";
      const imported=raw.map((item,index)=>({
        id:Date.now()+index,
        name:String(pick(item,["名称","数据名称","name","Name"])),
        category:String(pick(item,["分类","数据分类","category","Category"])||"未分类"),
        country:String(pick(item,["国家","country","Country"])),
        quantity:Number(pick(item,["数量","quantity","Quantity","count","Count"]))||0,
        source:String(pick(item,["来源","数据来源","source","Source"])),
        date:String(pick(item,["日期","更新日期","date","Date"])).slice(0,10),
      })).filter(item=>item.name&&item.country);
      if(!imported.length){setNotice("未识别到数据，请确认表头包含“名称”和“国家”");return;}
      setRows(current=>[...imported,...current]);setNotice(`正在保存 ${imported.length} 条数据…`);
      const response=await fetch("/api/records",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({records:imported})});
      if(!response.ok)throw new Error("save failed");
      const data=await response.json();setNotice(`已导入并保存 ${data.imported} 条数据`);
    }catch{setNotice("文件读取失败，请检查 CSV 或 Excel 格式");}
  }
  function exportRows(){const selected=filtered.slice(0,Math.max(0,limit));const csv=["名称,分类,国家,数量,来源,日期",...selected.map(r=>[r.name,r.category,r.country,r.quantity,r.source,r.date].map(escapeCsv).join(","))].join("\n");const blob=new Blob(["\ufeff",csv],{type:"text/csv;charset=utf-8"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=`国家数据_${new Date().toISOString().slice(0,10)}.csv`;a.click();URL.revokeObjectURL(url);setNotice(`已导出 ${selected.length} 条数据`);}
  return <main className="app-shell">
    <aside className="sidebar"><div className="brand"><span className="brand-mark">D</span><div><b>Data Atlas</b><small>全球数据管理中心</small></div></div><nav>{nav.map((item,index)=><button key={item} className={active===item?"active":""} onClick={()=>setActive(item)}><span>{["◫","↑","◇","◎","↓"][index]}</span>{item}</button>)}</nav><div className="sidebar-foot"><span className="status-dot"/>数据服务运行正常</div></aside>
    <section className="workspace"><header className="topbar"><div><p className="eyebrow">DATA OPERATIONS</p><h1>{active}</h1></div><div className="header-actions"><button className="icon-button" aria-label="通知">●</button><div className="avatar">林</div><div className="user"><b>林晓</b><span>数据管理员</span></div></div></header>
      <div className="content"><section className="welcome"><div><span className="pill">实时数据空间</span><h2>让跨国数据一目了然</h2><p>上传、分类、对比并按所需数量导出数据，所有操作集中在一个工作台。</p></div><div className="welcome-actions"><input ref={inputRef} type="file" accept=".csv,.xlsx,.xls" hidden onChange={e=>handleUpload(e.target.files?.[0])}/><button className="secondary" onClick={()=>inputRef.current?.click()}>上传数据</button><button className="primary" onClick={exportRows}>导出所选数据</button></div></section>
      {notice&&<button className="notice" onClick={()=>setNotice("")}>{notice}<span>×</span></button>}
      <section className="metrics"><article><span>数据总量</span><strong>{rows.reduce((s,r)=>s+r.quantity,0).toLocaleString()}</strong><em>较上期 +12.4%</em></article><article><span>覆盖国家</span><strong>{countries.length}</strong><em>全球数据来源</em></article><article><span>数据分类</span><strong>{categories.length}</strong><em>自动归类规则</em></article><article><span>本月导出</span><strong>24</strong><em>共 18,420 条</em></article></section>
      <section className="grid-two"><article className="panel compare-panel"><div className="panel-title"><div><span>国家数据对比</span><small>按当前数据数量汇总</small></div><button onClick={()=>setActive("国家对比")}>查看详情 →</button></div><div className="chart">{totals.slice(0,5).map(([name,value],index)=><div className="bar-row" key={name}><span>{name}</span><div className="bar-track"><div className={`bar bar-${index}`} style={{width:`${Math.round(value/maxTotal*100)}%`}}/></div><b>{value.toLocaleString()}</b></div>)}</div></article>
      <article className="panel export-panel"><div className="panel-title"><div><span>快速导出</span><small>组合条件后按数量下载</small></div></div><label>指定国家<select value={country} onChange={e=>setCountry(e.target.value)}><option>全部国家</option>{countries.map(i=><option key={i}>{i}</option>)}</select></label><label>数据分类<select value={category} onChange={e=>setCategory(e.target.value)}><option>全部分类</option>{categories.map(i=><option key={i}>{i}</option>)}</select></label><label>导出数量<input type="number" min="1" value={limit} onChange={e=>setLimit(Number(e.target.value))}/></label><button className="primary full" onClick={exportRows}>导出 {Math.min(filtered.length,limit)} 条数据</button></article></section>
      <section className="panel data-panel"><div className="panel-title table-heading"><div><span>数据明细</span><small>当前筛选共 {filtered.length} 条记录</small></div><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="搜索名称或来源…"/></div><div className="table-wrap"><table><thead><tr><th>数据名称</th><th>分类</th><th>国家</th><th>数量</th><th>来源</th><th>更新日期</th></tr></thead><tbody>{filtered.map(r=><tr key={r.id}><td><b>{r.name}</b></td><td><span className="tag">{r.category}</span></td><td>{r.country}</td><td className="number">{r.quantity.toLocaleString()}</td><td>{r.source}</td><td>{r.date}</td></tr>)}</tbody></table></div></section></div>
    </section></main>;
}
