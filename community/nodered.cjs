const { classify, safeError } = require('./shared.mjs')
module.exports = function(RED) {
  function JevTier(config) {
    RED.nodes.createNode(this,config)
    this.on('input', async (msg,send,done) => {
      try {
        msg.jev = await classify(msg.payload)
        send(msg)
        done()
      } catch (error) {
        done(new Error(safeError(error)))
      }
    })
  }
  RED.nodes.registerType('jev-tier', JevTier)
}
