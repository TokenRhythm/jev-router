import { modelRouterMiddleware } from 'langchain'
import { classify, contentText, tiers } from './shared.mjs'
export function jevRouter(models) {
  const keys = Object.keys(models)
  if (keys.length < 2 || !keys.every(k => tiers.includes(k))) throw Error('Invalid JEV tier map')
  return modelRouterMiddleware({
    choices: Object.fromEntries(keys.map(k=>[k,{model:models[k],criteria:k}])),
    instructions:'Choose a sufficient model tier.',
    classifier: {
      async invoke({state,questions},{signal}={}) {
        const {tier,probabilities}=await classify(contentText(state.content),keys,{signal})
        return { choices:{ [Object.keys(questions)[0]]:{type:'choice',choice:tier,probabilities,confidence:probabilities[tier]} } }
      },
    },
  })
}
