import { version } from 'zapier-platform-core'
import { authorization, route } from './decision.mjs'
async function recommend(z,bundle,task) {
  const headers = authorization(bundle.authData.apiKey)
  return route(task,async (url,body)=>{
    const res = await z.request({url,method:'POST',headers,body:JSON.stringify(body),
      redirect:'manual',skipThrowForStatus:true,throwForThrottlingEarly:false,timeout:5000})
    return {status:res.status,data:res.data}
  })
}
export const app = {
  version:'0.3.1',platformVersion:version,
  authentication:{
    type:'custom',
    fields:[{key:'apiKey',label:'TokenRhythm API Key',type:'password',required:true,
      helpText:'[Register](https://tokenrhythm.studio/register) and check JEV access. Connecting runs one paid decision on a fixed sample.'}],
    test:async (z,bundle)=>recommend(z,bundle,'Translate Monday'),
    connectionLabel:'TokenRhythm JEV',
  },
  creates:{route_model:{
    key:'route_model',noun:'Recommendation',
    display:{label:'Recommend Model Tier',description:'Sends a task excerpt to the paid TokenRhythm JEV API and returns a model tier.'},
    operation:{
      inputFields:[{key:'task',label:'Task',type:'text',required:true,helpText:'Do not send sensitive data.'}],
      perform:async(z,bundle)=>recommend(z,bundle,bundle.inputData.task),
      sample:{tier:'c0',probabilities:{c0:0.8,c1:0.1,c2:0.08,c3:0.02}},
      outputFields:[{key:'tier',label:'Model Tier',type:'string'}],
    },
  }},
}
