import os

landing_page = r"H:\movies\New folder\frontend\src\pages\LandingPage.tsx"
with open(landing_page, 'r+', encoding='utf-8') as f:
    c = f.read()
    c = c.replace("#10b981", "#0083C9")
    c = c.replace("16,185,129", "0,131,201")
    f.seek(0)
    f.write(c)
    f.truncate()

chatbot_page = r"H:\movies\New folder\frontend\src\components\ChatBot\FloatingChatBot.tsx"
with open(chatbot_page, 'r+', encoding='utf-8') as f:
    c = f.read()
    c = c.replace("var(--accent-green)", "#0083C9")
    c = c.replace("16, 185, 129", "0, 131, 201")
    # Replace the Bot icon with the PNG
    c = c.replace('<Bot size={26} color="black" strokeWidth={2.5} />', 
                  '<img src="/chatbot.png" alt="ChatBot" style={{ width: 26, height: 26, objectFit: "contain" }} />')
    c = c.replace('<Bot size={15} />', 
                  '<img src="/chatbot.png" alt="Nova" style={{ width: 15, height: 15, objectFit: "contain" }} />')
    c = c.replace('<Bot size={12} />', 
                  '<img src="/chatbot.png" alt="Nova" style={{ width: 12, height: 12, objectFit: "contain" }} />')
    f.seek(0)
    f.write(c)
    f.truncate()

print("Files modified.")
