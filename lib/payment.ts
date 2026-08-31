export type PaymentIntent = { reference:string; authorizationUrl?:string };
export interface PaymentProvider { name:string; initiate(input:{amount:number;currency:string;orderNumber:string}):Promise<PaymentIntent>; verifyWebhook(raw:string,signature:string|null):Promise<{reference:string;successful:boolean}> }
export class ManualTransferProvider implements PaymentProvider { 
  name="manual_transfer"; 
  async initiate({orderNumber}:{amount:number;currency:string;orderNumber:string}){
    return {reference:`MAN-${orderNumber}-${Date.now()}`};
  } 
  async verifyWebhook(_raw:string, _signature:string|null): Promise<{reference:string;successful:boolean}>{
    throw new Error("Manual transfers are verified by an authorized merchant, not webhooks.");
  } 
}
export const paymentProviders:Record<string,PaymentProvider>={manual_transfer:new ManualTransferProvider()};
