import { createPiece, createAction, Property, PieceAuth } from '@activepieces/pieces-framework'
import { classify, safeError } from '../../community/shared.mjs'
const auth = PieceAuth.SecretText({displayName:'TokenRhythm API key',required:true,
  description:'Register at https://tokenrhythm.studio/register and check paid JEV access.'})
const route = createAction({
  name:'route_model',displayName:'Recommend a model tier',auth,
  description:'Send a task excerpt to the paid JEV API and return a tier for a branch.',
  props:{task:Property.LongText({displayName:'Task',required:true,description:'Use non-sensitive text only.'})},
  async run({auth,propsValue}) {
    const apiKey = auth?.secret_text
    if (!apiKey) throw Error('MISSING_API_KEY')
    try { return await classify(propsValue.task, undefined, {apiKey}) }
    catch (err) { throw Error(safeError(err)) }
  },
})
export const jevRouter = createPiece({
  displayName:'TokenRhythm JEV',description:'Classify a task for conditional model selection.',
  logoUrl:'https://raw.githubusercontent.com/TokenRhythm/jev-router/main/community/logo.png',
  authors:['TokenRhythm'],auth,actions:[route],triggers:[],
})
