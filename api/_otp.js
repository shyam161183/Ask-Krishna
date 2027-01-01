// Sends and checks the 6 digit code. Message Central is used once its details are in Vercel.
// Until then TEST_OTP, a private 6 digit code that you choose, lets you log in without any SMS.
const BASE=process.env.MC_BASE||'https://cpaas.messagecentral.com',ID=process.env.MC_CUSTOMER_ID||'',PASS=process.env.MC_PASSWORD||'';
export const mode=ID&&PASS?'sms':/^\d{6}$/.test(process.env.TEST_OTP||'')?'test':'off';
let token='';
const call=async(path,params,o={})=>{const r=await fetch(`${BASE}${path}?${new URLSearchParams(params)}`,{signal:AbortSignal.timeout(20000),...o});const j=await r.json().catch(()=>({}));return{...j,http:r.status,rc:+(j.data?.responseCode||j.responseCode||j.status||r.status)}};
async function login(){const j=await call('/auth/v1/authentication/token',{customerId:ID,key:Buffer.from(PASS).toString('base64'),scope:'NEW',country:'91',...(process.env.MC_EMAIL?{email:process.env.MC_EMAIL}:{})});
  token=j.token||j.authToken||j.data?.token||j.data?.authToken||'';if(!token){console.error('message central login',j.http,j.rc,j.message);throw Object.assign(new Error('the OTP service did not accept the login details'),{status:502})}}
async function mc(path,params,method){if(!token)await login();let j=await call(path,params,{method,headers:{authToken:token}});if(j.http===401||j.http===403){await login();j=await call(path,params,{method,headers:{authToken:token}})}return j}
export async function send(phone){if(mode==='test')return{ref:'test'};
  const j=await mc('/verification/v3/send',{countryCode:'91',customerId:ID,flowType:'SMS',mobileNumber:phone,otpLength:'6'},'POST');
  if(j.rc===506)return{pending:true};if(j.rc!==200||!j.data?.verificationId){console.error('otp send',j.http,j.rc,j.message,j.data?.errorMessage);throw Object.assign(new Error('the code could not be sent, please try again in a minute'),{status:502})}
  return{ref:String(j.data.verificationId)}}
// Answers 'ok', 'wrong' or 'expired'.
export async function check(ref,code){if(mode==='test')return ref==='test'&&code===process.env.TEST_OTP?'ok':'wrong';
  const j=await mc('/verification/v3/validateOtp',{verificationId:ref,code},'GET');if(j.rc===200&&j.data?.verificationStatus==='VERIFICATION_COMPLETED')return'ok';if([703,705,505].includes(j.rc))return'expired';if([700,702,400].includes(j.rc))return'wrong';
  console.error('otp check',j.http,j.rc,j.message);throw Object.assign(new Error('the code could not be checked, please try again'),{status:502})}
