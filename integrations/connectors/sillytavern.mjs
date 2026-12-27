import { ENDPOINT,route } from './decision.mjs'
const { providerRequests:api, SlashCommandParser, SlashCommand, SlashCommandArgument, ARGUMENT_TYPE } = SillyTavern.getContext()
if (api?.apiVersion === 1) {
  const section = document.getElementById('extensions_settings')
  if (section && !document.getElementById('tokenrhythm-jev-key')) {
    const key = api.createKeyButton(ENDPOINT, {label:'TokenRhythm JEV key (paid API)'})
    key.id = 'tokenrhythm-jev-key'
    section.append(key)
  }
  SlashCommandParser.addCommandObject(SlashCommand.fromProps({
    name:'jev-tier',
    helpString:'Send an explicit task to the paid TokenRhythm JEV API. Returns c0, c1, c2 or c3. Omit secrets.',
    unnamedArgumentList:[SlashCommandArgument.fromProps({description:'Task',typeList:[ARGUMENT_TYPE.STRING],isRequired:true})],
    callback:async(_,task)=>{
      if (!api.hasKey(ENDPOINT)) throw Error('Set the TokenRhythm JEV key under Extensions first.')
      const result = await route(task,async(url,body)=>{
        const res=await api.send({url,body,method:'POST',auth:{mode:'bearer'},signal:AbortSignal.timeout(5000)})
        return {status:res.status,data:res.ok ? await res.json():null}
      })
      return result.tier
    },
  }))
}
