export class JevApi {
  name = 'jevApi'
  displayName = 'TokenRhythm JEV API'
  documentationUrl = 'https://tokenrhythm.studio/models'
  properties = [{displayName:'API Key',name:'apiKey',type:'string',typeOptions:{password:true},default:'',required:true}]
}
