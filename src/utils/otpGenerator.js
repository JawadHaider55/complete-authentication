export function generateOtp() {

    return Math.floor(100000 + Math.random()*900000).toString();
}

export const otpEmailHtml = (otp) => {
    return `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
      
      <!-- Header -->
      <div style="background: #4F46E5; padding: 2rem; text-align: center;">
        <h1 style="color: white; margin: 0; font-size: 22px;">My App</h1>
        <p style="color: rgba(255,255,255,0.8); margin: 8px 0 0; font-size: 14px;">Email verification</p>
      </div>

      <!-- Body -->
      <div style="padding: 2rem; background: #ffffff;">
        <p style="font-size: 16px; color: #111;">Assalam o Alaikum!</p>
        <p style="font-size: 14px; color: #555; line-height: 1.7;">
          Tumhara one-time password (OTP) neeche diya gaya hai. 
          Yeh sirf <strong>10 minute</strong> ke liye valid hai.
        </p>

        <!-- OTP Box -->
        <div style="background: #F5F3FF; border: 1.5px dashed #7C3AED; border-radius: 8px; padding: 1.5rem; text-align: center; margin: 1.5rem 0;">
          <p style="color: #6D28D9; font-size: 13px; margin: 0 0 8px; letter-spacing: 0.05em;">YOUR OTP CODE</p>
          <p style="color: #4C1D95; font-size: 36px; font-weight: bold; margin: 0; letter-spacing: 0.3em;">
            ${otp}
          </p>
        </div>

        <!-- Warning -->
        <div style="background: #F9FAFB; border-radius: 8px; padding: 1rem; margin-bottom: 1.5rem;">
          <p style="color: #666; font-size: 13px; margin: 0; line-height: 1.7;">
            Agar tumne yeh request nahi ki, is email ko ignore karo. Tumhara account safe hai.
          </p>
        </div>

        <p style="color: #888; font-size: 13px; text-align: center; margin: 0;">My App Team</p>
      </div>

      <!-- Footer -->
      <div style="border-top: 1px solid #eee; padding: 1rem 2rem; text-align: center;">
        <p style="color: #aaa; font-size: 12px; margin: 0;">
          Yeh ek automated email hai. Reply mat karo.
        </p>
      </div>

    </div>
    `;
};