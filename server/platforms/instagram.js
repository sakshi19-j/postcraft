const axios = require("axios");
require("dotenv").config();

let PAGE_ACCESS_TOKEN = null;

async function getPageAccessToken() {
  if (PAGE_ACCESS_TOKEN) return PAGE_ACCESS_TOKEN;

  const response = await axios.get(
    `https://graph.facebook.com/v19.0/${process.env.INSTAGRAM_PAGE_ID}`,
    {
      params: {
        fields: "access_token",
        access_token: process.env.INSTAGRAM_USER_TOKEN
      }
    }
  );

  PAGE_ACCESS_TOKEN = response.data.access_token;
  console.log("Instagram Page token loaded");
  return PAGE_ACCESS_TOKEN;
}

exports.publish = async (imageUrl, caption) => {
  const token = await getPageAccessToken();

  const container = await axios.post(
    `https://graph.facebook.com/v19.0/${process.env.INSTAGRAM_ACCOUNT_ID}/media`,
    {
      image_url: imageUrl,
      caption,
      access_token: token
    }
  );

  await axios.post(
    `https://graph.facebook.com/v19.0/${process.env.INSTAGRAM_ACCOUNT_ID}/media_publish`,
    {
      creation_id: container.data.id,
      access_token: token
    }
  );
};