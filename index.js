const { Telegraf } = require('telegraf')
const { message } = require('telegraf/filters')
const fs = require('fs');
const { jsr, jsa, removeExtraSpaces, removeNumbers, decipherRussianFromEnglishLookalikes, processText } = require("./utils.js")

const bot = new Telegraf()

bot.start((ctx) => ctx.reply('Welcome'))
bot.launch()

const users = new Map();


bot.hears(/^add (.*)/i, next => {
    if (next.from.id != 7574784414 && next.from.id != 6557248705) return next.reply("❌ У вас нет доступа для этой команды!")
    
    let word = next.match[1]
    if (!word) return next.reply("❌ Произошка ошибка.\n Введите запретное слово!")
    
    jsa('trollWords.json', removeExtraSpaces(word.toLowerCase()));
    next.reply("✅ Вы успешно создали триггер на слово " + word)
})

bot.hears(/^delete (.*)/i, next => {
    if (next.from.id != 7574784414 && next.from.id != 6557248705) return next.reply("❌ У вас нет доступа для этой команды!")
    
    let word = next.match[1]
    if (!word) return next.reply("❌ Произошка ошибка.\n Введите запретное слово!")
    
    let restrictedMessages = JSON.parse(fs.readFileSync('trollWords.json', 'utf8'));
    if (!restrictedMessages.includes(word)) return next.reply("❌ Произошка ошибка.\n Слово не найдено!")
    
    jsr('trollWords.json', removeExtraSpaces(word.toLowerCase()));
    next.reply("✅ Вы успешно удалили триггер на слово " + word)
})

bot.hears(/^rest/i, next => {
    if (next.message.chat.id < 0) return next.reply("❌Эта команда доступна только в личных сообщениях! ")
    if (next.from.id != 7574784414 && next.from.id != 6557248705) return next.reply("❌ У вас нет доступа для этой команды!")
        
    let restrictedMessages = JSON.parse(fs.readFileSync('trollWords.json', 'utf8'));
    let text = "🔞 Вот список запрещенных слов:\n\n "
    restrictedMessages.map(cmd => text += `[🔴] ${cmd}\n\n`)
    next.reply(text)
})




bot.hears(/преф (.*)/i, async next => {
  if (next.from.id != 7574784414 && next.from.id != 6557248705) return next.reply("❌ У вас нет доступа для этой команды!")
        
  
  try {
  await bot.telegram.promoteChatMember(next.chat.id, next.message.reply_to_message.from.id, {
    can_change_info: true,
    can_delete_messages: true, 
    can_invite_users: true,
    can_restrict_members: true,
    can_pin_messages: true,
    can_promote_members: true,
    is_anonymous: false,
    custom_title: next.match[1],   
});
  }
  catch(err) {
    next.reply('Произошла ошибка! ' + err)
  }
 next.reply("✅ Префикс выдан успешно!" + next.match[1])



});
bot.hears(/размут/i, async next => {
    if (next.from.id != 7574784414 && next.from.id != 6557248705) return next.reply("❌ У вас нет доступа для этой команды!")
        
    if(!next.message.reply_to_message.from.id) return next.reply("❌ Пользователь не найден!")
        let user = users.get(next.message.reply_to_message.from.id)
       // if(!user?.muted) return next.reply("❌ Пользователь не в муте!")
        next.reply("✅ Ограничения сняты!")
        try {

const chat = await next.telegram.getChat(next.chat.id);
await next.telegram.restrictChatMember(next.chat.id, next.message.reply_to_message.from.id, { 
    permissions: chat.permissions,until_date: 0})}
catch (err) { next.reply("🔴 Произошла ошибка!: " + err + "" +  next.message.reply_to_message.from.id) }
        if(user) user.muted = false
    console.log()
})

bot.hears(/(.*)/i, async next => {


    console.log(next.message.reply_to_message)
   
    if(!users.has(next.from.id)) {
        users.set(next.from.id, {messages:[], muted: false})
        let user = users.get(next.from.id)
        user.messages.push(processText(next.text))
    }
    else {
        
        let user = users.get(next.from.id)
     
        user.messages.push(processText(next.text))
    }

       let user = users.get(next.from.id)
     console.log("users:", users)

    if (next.message.chat.id > 0) return next.reply("❌Чтобы работать, бот должен находится в чате! ")
    let restrictedMessages = JSON.parse(fs.readFileSync('trollWords.json', 'utf8'));
    if(next.text.includes("🔞 Вот список запрещенных слов:")) return
    for (let msg of restrictedMessages) {

        if (processText(next.text).includes(msg)) {
            next.reply("⚠ Обнаружен троллинг!")
            try { await next.telegram.restrictChatMember(next.chat.id, next.from.id, {can_send_messages: false,until_date: (Math.floor(Date.now() / 1000) + 3_600) })}
            catch (err) { next.reply("🔴 Произошла ошибка!: " + err) }
            next.reply(`👥 Пользователь ${next.from.first_name} был замечен за троллингом, и отправляется в мут!`)
            user.muted = true
            user.messages.length = 0
        }

        else if ((user.messages.join(" ")).includes(msg)  && !user.muted) {
            next.reply("⚠ Обнаружен троллинг!")
            try { await next.telegram.restrictChatMember(next.chat.id, next.from.id, {can_send_messages: false,until_date: (Math.floor(Date.now() / 1000) + 3_600) })}
            catch (err) { next.reply("🔴 Произошла ошибка!: " + err) }
            next.reply(`👥 Пользователь ${next.from.first_name} был замечен за 🪜🪜🪜🪜троллингом🪜🪜🪜, и отправляется в мут!`)
            user.muted = true
            user.messages.length = 0
        }
        else {
            if(user.messages.length >20) user.messages.length = 0
        }
    }
})


process.once('SIGINT', () => bot.stop('SIGINT'))
process.once('SIGTERM', () => bot.stop('SIGTERM'))