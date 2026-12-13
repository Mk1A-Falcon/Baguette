require("dotenv").config();
const axios = require("axios");        // slack bot basic starter kit btw

const { systeminstructions} = require("./config.js");     // config instructions

const { savememory, gitmemory, deletememory }  = require("./memory.js");    // database functions

const { OpenRouter } = require("@openrouter/sdk");   // read the documentation here https://docs.ai.hackclub.com/

const { GoogleGenAI } = require("@google/genai");    // read the documentation here https://aistudio.google.com/docs/api-key?codelanguage=javascript

const { App } = require("@slack/bolt");              // read the documentation ere oui oui

// Actual connections from here->
const app = new App({
  token: process.env.SLACK_BOT_TOKEN,
  appToken: process.env.SLACK_APP_TOKEN,
  socketMode: true
});

const hcai = new OpenRouter({
  apiKey: process.env.HCAI_API_KEY,
  serverURL: "https://ai.hackclub.com/proxy/v1"
});

const geminiai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

//Commands from here->

async function gemaicall(model,prompt,systeminstructions) {
  const output = await geminiai.models.generateContent ({
    model: model,
    contents: prompt,
    config: {
      systemInstruction : systeminstructions
    }
  });

  return output.text;   // Wow I forgot we had to return stuff in functions :igb:
};

// https://docs.ai.hackclub.com/api/chat-completions.html#example-request
async function hcaicall(model,prompt,systeminstructions) {
  const output =  await hcai.chat.send({
    chatRequest : {
    model: model,
    messages: [
      { role : "system", content : systeminstructions},
      { role : "user", content: prompt}
    ],
    stream: false,
    }                    // what this line does is sends the whole message at once rather than sending it in bits as the case with chatbots and stuff
  });

  return output.choices[0].message.content;   // Added in commit uhh Idk just search it ig (db92eb4)
};

// commands start here
app.command("/baguette-ping", async ({command,ack,respond}) => {
  const start = Date.now();
  await ack();
  const latency = Date.now() - start;
  await respond ({ text: `Baguette is Up! :yay:\nLatency: ${latency}ms`});
});


app.command("/baguette-flip", async ({command,ack,respond}) => {
  const roll = Math.random()
  let result;
  await ack();

  if (roll > 0.5) {
   result = `The flip was 👀 \nHeads! :sonbaby-anim:`}
  else {
   result = `The flip was 👀 \nTails! :pet-baguette:`
  }

  await respond ({ 
    text : result,
    response_type : "in_channel",
});
});

app.command("/baguette-customs-incident", async ({command,ack,respond}) => {
  await ack();
  await respond ({
    text: `On the unsuspecting night of 25th September, 2026\nA dumbass with little help from @ayesha bought keycaps for 50 stardust.\nLittle did he know that those keycaps were 300$ amounting to over 190$ in customs :sonbaby-anim:\nLegends say The baguette still awaits his parcel...\n\nUpdate: It arrived and only cost 22$ in customs :3c: (I still declined it though :shrug3d:)`,
    response_type : "in_channel"
  });
});

app.command("/baguette-help", async ({command,ack,respond}) => {
  await ack();
  await respond({
      text: `Availaible Commands:
      1. Actual Commands-
        /baguette-ping : Check the bot's latency
        /baguette-dog : Fetches an image from the Dog.ceo API.
        /baguette-help : The help command for @Baguette slackbot (current occurence)
        /baguette-flip : Randomly flips a coin! (in_channel)
        /baguette-quote : Expels out a random quote! (in_channel)
      2. Joke Commands- 
        /baguette-customs-incident : Tells the lore behind the customs...
      EVENTS:
      1. Triggers with a automated response on the mention of "Mk1A"(not case sensitive)(Does not get triggered by bot_messages).
      2. Welcomes user to the channel upon entry.(Strictly restricted to the channel <#C0BMFNBG1FU>)`
});
});

app.command("/baguette-dog", async ({command,ack,respond}) => {
  await ack();
  
  try {
    const response = await axios.get("https://dog.ceo/api/breeds/image/random");
    await respond ({
      blocks: [{
        type: 'image',
        image_url: response.data.message,
        alt_text: 'a random dog'
      }]
    });
  }
  catch(err) {
    console.error(err);
    await respond ({text: `Failed to fetch one :( Looks like even the dogs are angry.`})
  }
});

app.event('member_joined_channel', async ({event, client}) =>{
  if (event.channel === `C0BMFNBG1FU`) {await client.chat.postMessage ({
    channel :event.channel,
    text : `:SIREN1: *WELCOME TO THE CHANNEL* <@${event.user}> :RAHH::siren1:\n*Prepare to be disappointed* :omgg2: Also Join :shard:<#C0BBY3B43EJ> while you're at it :constipation:\nCC <@U0AE3R4FR3R>`
  })}
});

// Automated message that sends when someone types Mk1A irrespective of what case or position it is in! (it pinged me earlier gng I had to fix it)
app.message(/Mk1A/i, async ({message,say}) => {
  try {
    if (message.subtype === 'bot_message') return; /// code line copied from Gemini(ai) to prevent relooping between bots
    await say ({ //so say is for app.messages mhmm goog
      text: "Did someone call for a *FRESH BAGUETTE?* :frenchparrot:",
      thread_ts : message.ts, 
    })
  }
  catch(err) { // I realized err can be any string Ig but it's alr
    console.error(err);
    await say ({
      text : "Aww man I can't ping baguette now :3d-sad-emoji:"
    })
  }
});

app.message(/output/i, async ({message,say}) => {     // its a running joke in #ship-talkers lmao
    try{
      if (message.subtype === `bot_message`) return;
      await say ({
        text: `https://hackclub.slack.com/archives/C07TCQ45NTS/p1790691255153049`,
        thread_ts : message.ts,
      })
    }
    catch(err) {
      console.log(err);
      await say ({
        text : `Aww man no output? :3d-sad-emoji:`,
        thread_ts : message.ts,
      });
    }
  });

app.command("/baguette-quote", async ({command,ack,respond})  => {
  await ack();
  try {
    const api = process.env.API_QUOTE_OF_DAY;
    const response = await axios.get(`https://zenquotes.io/api/random/${api}`);    
    const quote = response.data[0]; //since it's a array https://docs.zenquotes.io/zenquotes-documentation/
    await respond ({
      text : `${quote.q} \nBy ${quote.a}`,
      response_type : "in_channel"
    });
  }
  catch(err) {
    console.error(err);
    await respond ({
      text: `AWW MAN how am I supposed to get my motivation now :sad-pf:\nError fetching quote :pf:`
    })
  }

});


// ai capabilities from here-

// find all models from hcai here- https://ai.hackclub.com/models
// find all models from googleaistudio here- https://aistudio.google.com/docs/models/

app.event("app_mention", async ({ event,client,say }) => {
  const prompt = event.text.replace(/<@[^>]+>/g, " ").trim(); //what this line does is strips the @app_slackbot_id mention from the prompt. This is like a industry standard or smth? I just got it from a random repo and have also used it in @lackbot too
  const thread_ts = event.thread_ts;  // so a very good thing I figured from uilding previous slackbots is that I can use this for making it thread, IF pinged in a thread but sends to main channel if pinged in a parent message(since it doesnt have a timestamp!)
  try {
    await client.chat.postEphemeral({     // app mention by default sends a public message so poseEphemeral basically means private
      text: `:black-hole: better than lackbot btw :cat_laugh:`,
      channel: event.channel,
      user: event.user,
      thread_ts: thread_ts,
    });
    
    if (prompt === "") {
      await say({
        text: "_Hii_ :hii: whassup :3c:",
        thread_ts: thread_ts,
      });
    }
    else {
      try {

      }
      catch {
        await say ({
          
        });
      }
    };
  }
  catch (err) {
    await client.chat.postEphemeral({
      text: `Uhhh so fk the AI bro, smhw you even messed up the slack api :uuh:\n\nError: SlackBolt api failed, contact <@U0AE3R4FR3R> if you feel like this is a problem :pf:`
    })
  }
});



app.command("/baguette-ai", async({command,ack,respond}) => {
  await ack();
  const prompt = command.text;    // Anything written after the command is "command.text" if we were to use something which uses more than one reference(argument) then we split this part
  let responses;
  let augmentedprompt;

  await respond({                 // sends a basic confirmation that the app is working/ has registered the command
    text: `:happy_ping_sock:`
  })

  if (prompt.trim()==="") {       // .trim basically trims all whitespaces i.e. space/tab/anythign around a text and if "  " type string is present it just gets trimmed
    await respond ({
      text: `Please _*provide a argument*_ or _*query*_ to process :happy_ping_sock:`
    });
  }
  else {
    // ai part
    try {
      let hugememorydump = "";
      const memories = gitmemory(command.user_id);    // gitmemory returns a list that has dictionaries inside
      for (const i of memories) {                     // we gonna acess those dictionaries by iterating through the list And the dict at the same time
        hugememorydump += i.memory + "\n";            // here memory is a key value so i.memory is basically acesiing the "value' value of the key
      };

      augmentedprompt = `
        The memories below are the ones already stored about the user!
        ${hugememorydump}
        
        The next prompt is the latest prompt asked by the user!
        ${prompt}
      `;
    }
    catch (err) {
      console.log(err);
      augmentedprompt = prompt;
    };
    try {
      responses = await hcaicall("openai/gpt-6-luna-pro",augmentedprompt, (systeminstructions + `currently being used model is GPT-6-LUNA-PRO`)); // https://ai.hackclub.com/models/openai/gpt-6-luna-pro
      await respond({
        text: responses,
      });
    }
    catch (err) {
      console.log(err);
      try {
        try {
        responses = await hcaicall("anthropic/claude-haiku-5.5", augmentedprompt,(systeminstructions + `Currently being used model is HAIKU 5.5`));
        await respond ({
          text: `_*Gpt-6 Luna*_ failed :3d-sad-emoji:, switching to _*Haiku 5.5*_ :happy_ping_sock:`
        });
        await respond({
          text: responses,
        });
       }
       catch (err) {
        console.log(err);
        responses = await hcaicall("openai/gpt-6.3-astra", augmentedprompt,(systeminstructions + `Currently being used MODEL IS GPT-6.2-ASTRA ABSOULTE PEAK BTW`));
        await respond({
          text: `_*Claude-Haiku (uwu) 5.5*_ failed :wtf:, switching to _*GPT 6.2 ASTRA*_ :fear-cat:`
        });
        await respond({
          text: responses
        });
       };
      }
      catch (err) {   // https://aistudio.google.com/docs/models/gemini-3.5-flash-lite
        console.log(err);
        try {
          responses = await gemaicall("gemini-3.5-flash-lite", augmentedprompt,(systeminstructions + `Currently being used model is Gemini 3.5 Flash Lite.`));
          await respond ({
            text: 'Looks like HCAI is out of money again :loll: Anyways switching to Gemini_*(3.5 Flash Lite)*_ :constipation:'
          });
          await respond ({
            text: responses,
          })
          }
        catch (err) {
          console.log(err);
          await respond ({
            text: `:pf: I dont even know how you managed to fail both hcai and google at the same time :igb:\n\nJust go to chatgpt or smth.`
          });
        };
      }
    }
  };
});

// Memory and stuff-

app.command("/baguette-remember", async ({command,ack,respond}) => {
  await ack();
  const memoryto = command.text.trim();
  if (memoryto==="") {     // Same logic as the /bagutte-ai command
    await respond ({
      text : `:uuh: Sorry gng I dont really take in just nothing :tuff-minion:\n\n_Error: No memory TEXT specified. Memory is a NOT NULL degree._`
    });
  }
  else {
    try{
      const output = savememory(
        command.channel_id,
        command.user_id,
        memoryto
      );
      if (output.changes===1) {
        await respond ({
          text: `*Memory Inserted Succesfully!* :happi:\n\n_New Memory added to user_ <@${command.user_id}> : "${memoryto}"\n_Time to sell this data to third parties_ :thumbs-up:`
        });
      };
    }
    catch (err) {
      console.log(err);
      await respond ({
        text: `Aww man <@U0CAY1S9B1N> had a error trying to insert into the database :nooovanish: \n\nConsider contacting <@U0AE3R4FR3R> if you feel like this is a bug :pf:`
      });
    };
  };
});

app.command("/baguette-memories", async ({command,ack,respond}) => {
  await ack();
  
  try {
  const memories = gitmemory(command.user_id);
  let idandmemories = "";

  for (const i of memories) {
    idandmemories += i.id + ": " + i.memory + "\n";
  }

  if (memories.length === 0){
    await respond({
      text: `aww man :sadsip: I forgor who you are :cryin-anim:\n\n_Error : No record found out about user ${command.user_id}_ :3d-sad-emoji:`
    })
  }
  else {
    await respond({
      text: `So far I have sold all this data about you to random third parties :thumbs-up:\n\n${idandmemories}`
    });
  };
 }
 catch (err) {
  console.log(err);
  await respond ({
    text: `Aww man I forgor :3d-sad-emoji:\n\nError: <@U0CAY1S9B1N> faced a error while trying to access the database. Consider contacting <@U0AE3R4FR3R> if you feel like this is a bug....`
  });
 };
});

app.command("/baguette-forget", async ({command,ack,respond}) => {
  await ack();
  const id = Number(command.text.trim());   //Number is the int of js

  if (!Number.isInteger(id) || id <= 0) {      // basically checks if id is Not an integer OR id is negative and then runs "return" since those are invalid datatypes for the function
    await respond ({
      text: `Inputted Id number is not *A NUMBER* :ANGY: :cryin:\n\n*Hint:* _Check *id* of the memory you want to delete from */baguette-memories* and input that as a single Number with no spaces._`
    });
    return;
  };

  try{
    const output = deletememory(command.user_id,id);
    if (output.changes === 1) {
      await respond({
        text : `I forgor :3d-sad-emoji:\n_The memory has been deleted_ :pf: Maybe the real memory was the friends we made along the way :peak:\n\n_Deleted Memory #${id}_ :o7:`
      });
    }
    else {
      await respond({
        text : `:huh3d: Okay so it did not get deleted for some reason :uuh: dw it's safe here with me :thumbs-up: and the third parties ofc. :sillybleh:`
      });
    };
  }
  catch (err) {
    console.log(err);
    await respond ({
      text : `<@U0CAY1S9B1N> had a error accesing the database :nooovanish:\n\nConsider contacting <@U0AE3R4FR3R> if you feel like this is a bug....`
    });
  };
});




// Ahh the bottom stuff I have no idea what it does but the guide stated it as necessary so...
(async () => {
  await app.start();
  console.log ("bot is up");
})();