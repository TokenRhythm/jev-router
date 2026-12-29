import type {
  IExecuteFunctions,
  INodeExecutionData,
  INodeType,
  INodeTypeDescription,
} from 'n8n-workflow';
import { NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';
import { decisionBody, decisionResult, safeError } from './decision';

export class Jev implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'TokenRhythm JEV',
    name: 'jev',
    group: ['transform'],
    version: 1,
    icon: { light: 'file:jev.svg', dark: 'file:jev.svg' },
    subtitle: 'Recommend a model tier',
    usableAsTool: true,
    description: 'Recommend a model tier using the paid TokenRhythm JEV API',
    defaults: { name: 'TokenRhythm JEV' },
    inputs: [NodeConnectionTypes.Main],
    outputs: [NodeConnectionTypes.Main],
    credentials: [{ name: 'jevApi', required: true }],
    properties: [
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        options: [
          {
            name: 'Recommend Tier',
            value: 'recommend',
            action: 'Recommend a model tier',
            description: 'Use the paid JEV API to classify a task',
          },
        ],
        default: 'recommend',
      },
      {
        displayName: 'Task',
        name: 'task',
        type: 'string',
        default: '',
        required: true,
        description:
          'Send only this task excerpt to the paid JEV API. Omit secrets. One request per item.',
      },
    ],
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    const { apiKey } = await this.getCredentials('jevApi');
    if (typeof apiKey !== 'string' || !apiKey.trim() || /[^!-~]/.test(apiKey.trim())) {
      throw new NodeOperationError(this.getNode(), 'MISSING_API_KEY');
    }
    const items = this.getInputData();
    const output: INodeExecutionData[] = [];
    for (let i = 0; i < items.length; i++) {
      this.getExecutionCancelSignal?.()?.throwIfAborted();
      try {
        const body = decisionBody(this.getNodeParameter('task', i));
        const response = await this.helpers.httpRequestWithAuthentication.call(
          this,
          'jevApi',
          {
            url: 'https://tokenrhythm.studio/v1/decision',
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body,
            json: true,
            timeout: 5000,
            disableFollowRedirect: true,
            returnFullResponse: true,
            ignoreHttpStatusErrors: true,
          },
          { preAuthenticationRetryStatusCode: [] },
        );
        const json = decisionResult(response.statusCode, response.body);
        output.push({ json, pairedItem: { item: i } });
      } catch (error) {
        // Never include upstream exceptions, response data, or the input task in errors.
        const detail = safeError(error);
        if (!this.continueOnFail()) {
          throw new NodeOperationError(this.getNode(), detail, { itemIndex: i });
        }
        output.push({ json: { error: detail }, pairedItem: { item: i } });
      }
    }
    return [output];
  }
}
