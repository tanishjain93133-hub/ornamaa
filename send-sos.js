export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { phoneNumber, latitude, longitude, time } = req.body;

  if (!phoneNumber || !latitude || !longitude || !time) {
    return res.status(400).json({ error: 'Missing required parameters' });
  }

  // Retrieve credentials from environment variables per security requirements
  const accountSid = process.env.TWILIO_ACCOUNT_SID || 'AC17a8abaff80daf2534c70710c3d05b80';
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const messagingServiceSid = process.env.TWILIO_MESSAGING_SERVICE_SID || 'MG1aaa2c03fc79e9486776f9509248ba36';

  if (!authToken) {
    return res.status(500).json({ error: 'Server misconfiguration: Twilio Auth Token missing in environment.' });
  }

  // Format destination phone number
  let formattedPhone = phoneNumber.trim();
  if (formattedPhone.length === 10 && !formattedPhone.startsWith('+')) {
    formattedPhone = `+91${formattedPhone}`; // Default to Indian country code
  } else if (!formattedPhone.startsWith('+')) {
    formattedPhone = `+${formattedPhone}`;
  }

  // Native fetch directly to Twilio REST API API (no Twilio SDK needed)
  const twilioUrl = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;

  const bodyData = new URLSearchParams();
  bodyData.append('To', formattedPhone);
  bodyData.append('MessagingServiceSid', messagingServiceSid);
  bodyData.append('Body', `🚨 Emergency Alert!\nI need help urgently.\nLocation: https://maps.google.com/?q=${latitude},${longitude}\nTime: ${time}`);

  try {
    const response = await fetch(twilioUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': 'Basic ' + Buffer.from(`${accountSid}:${authToken}`).toString('base64')
      },
      body: bodyData.toString()
    });

    const data = await response.json();

    if (response.ok) {
      return res.status(200).json({ success: true, messageId: data.sid });
    } else {
      console.error('Twilio Error Response:', data);
      return res.status(response.status).json({ success: false, error: data.message });
    }
  } catch (error) {
    console.error('Twilio Fetch Error:', error);
    return res.status(500).json({ success: false, error: error.message || 'Failed to send SOS' });
  }
}
