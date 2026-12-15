import React from 'react'
import { contact } from '../data/profile'

const experience = [
  ['Nov 2025 – Present','IBM','Application Developer','On the IBM.com platform team, I build reusable Adobe Experience Manager components with Java, OSGi, Sling and HTL. I work on accessibility and layout stability, and build AI tools for component setup and testing.'],
  ['Nov 2024 – Jun 2025','Outlier','LLM Evaluator · Contract','I compared model responses, checked technical accuracy and explained where the reasoning broke down.'],
  ['2023 – 2025','CSI · VIT-AP','Technical Lead','I helped run developer workshops, hackathons and technical talks for the Computer Society of India student chapter.'],
  ['Class of 2025','VIT-AP University','B.Tech in Computer Science & Engineering','Specialization in artificial intelligence and machine learning. CGPA 8.98 / 10.']
]
const achievements = [
  ['01','HackerRank Orchestrate','Buy or Wait? placed 17th out of 3,062 in September 2026. I placed 62nd in August and 62nd out of 1,983 in the offline competition.'],
  ['02','Google PromptWars','WanderlustAI placed sixth. EcoTrack scored 96.69 out of 100.'],
  ['03','OpenAI × Outskill','ReviewMind, my pull request review agent, made the top 1,000.'],
  ['04','Research & publications','Best Paper Award at ICOECA 2024. My research includes image generation with GANs and a book chapter on AI for tsunami early warning systems.'],
  ['05','Teaching AI agents','I ran six hands-on sessions over two days at BGS College.','BGS_College_Hands_On_Lab']
]
const certifications = [
  ['Anthropic','Claude certification'],
  ['Adobe','Certified Professional · AEM Sites Developer','90%'],
  ['AWS','Certified Cloud Practitioner'],
  ['IBM','Generative & Agentic AI Foundation'],
  ['IBM','Enterprise Design Thinking Practitioner']
]
function Heading({title,n}){
  return <div className="sechead" data-build=""><h2>{title}<span>.</span></h2><span className="mono">0{n} / 04</span></div>
}
export default function Profile(){
  return <>
    <section className="segment wrap" id="about">
      <Heading title="About me" n={3}/>
      <div className="story">
        <div className="bio" data-build="">
          <p>I’m Naga Sai Rahul Vudumula, a software engineer based in Bengaluru.</p>
          <p>I like building tools that give people time back. At IBM, that means taking hours out of component setup. Outside work, I built PulseBLR to make it easier to find tech meetups in my city.</p>
          <a className="pill" href={contact.resume} target="_blank" rel="noreferrer">View résumé <span aria-hidden="true">↗</span></a>
        </div>
        <ol>{experience.map(([dates,org,role,note])=>
          <li key={org} data-build="">
            <div className="mono">{dates}</div><h3>{org}</h3>
            <b>{role}</b><p>{note}</p>
          </li>
        )}</ol>
      </div>
    </section>
    <section className="segment wrap" id="recognition">
      <Heading title="Highlights" n={4}/>
      {achievements.map(([n,title,desc,repo])=>
        <div key={n} className="award" data-build="">
          <span className="mono">/{n}</span>
          <h3>{title}</h3>
          <p>{desc} {repo && <a href={contact.github+'/'+repo} target="_blank" rel="noreferrer">Workshop materials ↗</a>}</p>
        </div>
      )}
      <div className="certs">
        <h3 className="mono" data-build="">Certifications</h3>
        <ul>{certifications.map(([org,title,score])=>
          <li key={title} data-build="">
            <svg viewBox="0 0 32 32" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><path d="m16 2 4 3 5 .5 1.5 5 3.5 5-3.5 5-1.5 5-5 .5-4 4-4-4-5-.5-1.5-5-3.5-5 3.5-5 1.5-5 5-.5Z"/><path d="m10 16 4 4 8-9"/></svg>
            <strong>{org}{score?' · '+score:''}</strong>
            <p>{title}</p>
          </li>
        )}</ul>
      </div>
    </section>
  </>
}
