import { defineUiPlugin, usePluginRpcClient } from '@cherrystudio/plugin-sdk/ui'
import { createElement as h, useRef, useState } from 'react'
function Panel() {
  const rpc=usePluginRpcClient(), key=useRef(null), task=useRef(null)
  const [message,show]=useState(''), [busy,lock]=useState(false)
  function button(title,call) {
    return h('button',{type:'button',disabled:busy,onClick:async()=>{
      lock(true)
      try { show(await call()) } catch { show('Request failed. Check host permissions.') }
      finally { lock(false) }
    }}, title)
  }
  return h('section',null,
    h('p',null,'One paid call sends up to 1,600 task characters to tokenrhythm.studio. Omit secrets.'),
    h('input',{ref:key,type:'password',autoComplete:'off',placeholder:'TokenRhythm API key'}),
    button('Save key',()=>{ const value=key.current.value.trim();key.current.value='';return rpc.save(value) }),
    button('Remove key',()=>rpc.clear()),
    h('p',null,'c0 Quick · c1 Balanced · c2 Deep · c3 Flagship'),
    h('textarea',{ref:task,maxLength:1600,placeholder:'Task to classify'}),
    button('Recommend tier (paid)',()=>rpc.route(task.current.value)),
    h('output',{'aria-live':'polite'},message))
}
export default defineUiPlugin({
  id:'tokenrhythm.jev-router',i18n:{resources:{en:{title:'JEV Router'},'zh-CN':{title:'JEV 模型路由'}}},
  settings:{titleKey:'title',component:Panel},setup(){},
})
