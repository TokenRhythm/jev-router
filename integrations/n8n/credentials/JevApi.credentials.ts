import type {
  ICredentialDataDecryptedObject,
  ICredentialTestRequest,
  ICredentialType,
  IHttpRequestOptions,
  INodeProperties,
} from 'n8n-workflow';

export class JevApi implements ICredentialType {
  name = 'jevApi';
  icon = { light: 'file:../nodes/Jev/jev.svg', dark: 'file:../nodes/Jev/jev.svg' } as const;
  displayName = 'TokenRhythm JEV API';
  documentationUrl = 'https://tokenrhythm.studio/models';

  supportedNodes = ['n8n-nodes-tokenrhythm-jev.jev'];
  restrictToSupportedNodes = true as const;

  async authenticate(
    credentials: ICredentialDataDecryptedObject,
    request: IHttpRequestOptions,
  ): Promise<IHttpRequestOptions> {
    const origin = 'https://tokenrhythm.studio';
    const method = (request.method ?? 'GET').toUpperCase();
    const expected = method === 'GET' ? '/v1/models' : method === 'POST' ? '/v1/decision' : '';
    if (
      !expected ||
      (request.baseURL && request.baseURL !== origin) ||
      (request.url !== origin + expected &&
        !(request.baseURL === origin && request.url === expected))
    ) {
      throw new Error('INVALID_JEV_ENDPOINT');
    }
    const { apiKey } = credentials;
    if (typeof apiKey !== 'string' || !apiKey.trim() || /[^!-~]/.test(apiKey.trim())) {
      throw new Error('MISSING_API_KEY');
    }
    return {
      ...request,
      disableFollowRedirect: true,
      headers: { ...request.headers, Authorization: 'Bearer ' + apiKey.trim() },
    };
  }

  // Verify the key against the authenticated catalog without requesting a decision.
  // A valid key does not guarantee access to JEV or sufficient credit.
  test: ICredentialTestRequest = {
    request: {
      method: 'GET',
      baseURL: 'https://tokenrhythm.studio',
      url: '/v1/models',
      disableFollowRedirect: true,
      timeout: 5000,
    },
  };

  properties: INodeProperties[] = [
    {
      displayName: 'API Key',
      name: 'apiKey',
      type: 'string',
      typeOptions: { password: true },
      default: '',
      required: true,
    },
  ];
}
