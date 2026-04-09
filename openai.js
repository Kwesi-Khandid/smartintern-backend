require("dotenv").config();
const OpenAI = require("openai");
const chatgtp = new OpenAI({
 apiKey:process.env.OPENAI_API_KEY
})

const ask = async(content)=>{
  try{
  const result = await chatgtp.chat.completions.create(
    {
  model:"gpt-4o-mini",
  messages: [
    {"role": "user", "content": `${content}`},
  ],

});

const message = result.choices?.[0]?.message.content;
 return message;

} catch (error) {
    console.error("Error calling OpenAI API:", error);
    if (error.response) {
      console.error("Status:", error.response.status);
      console.error("Data:", error.response.data);
    } else if (error.message) {
      console.error("Message:", error.message);
    }
    return undefined;
  }

}

module.exports = ask;