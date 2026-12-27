import { authorization, route } from './decision.mjs'
export class Jev {
  description = {
    displayName:'TokenRhythm JEV', name:'jev', group:['transform'], version:1,
    description:'Recommend a model tier using the paid TokenRhythm JEV API',
    defaults:{name:'TokenRhythm JEV'},inputs:['main'],outputs:['main'],
    credentials:[{name:'jevApi',required:true}],
    properties:[{displayName:'Task',name:'task',type:'string',default:'',required:true,
      description:'Send only this task excerpt to the paid JEV API. Omit secrets. One request per item.'}],
  }
  async execute() {
    const {apiKey} = await this.getCredentials('jevApi')
    const headers = authorization(apiKey)
    const items = this.getInputData()
    const output = []
    for (let i=0;i<items.length;i++) {
      this.getExecutionCancelSignal?.()?.throwIfAborted()
      try {
        const json = await route(this.getNodeParameter('task', i), async (url,body)=>{
          const response = await this.helpers.httpRequest({
            url,method:'POST',headers,body,json:true,timeout:5000,disableFollowRedirect:true,
            returnFullResponse:true,ignoreHttpStatusErrors:true,
          })
          return {status:response.statusCode,data:response.body}
        })
        output.push({json,pairedItem:{item:i}})
      } catch (err) {
        if (!this.continueOnFail()) throw err
        output.push({json:{error:err.message},pairedItem:{item:i}})
      }
    }
    return [output]
  }
}
