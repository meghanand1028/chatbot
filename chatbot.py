from dotenv import load_dotenv

load_dotenv()

from langchain_groq import ChatGroq
from langchain_core.messages import AIMessage, SystemMessage, HumanMessage

# model = ChatGroq(model = "openai/gpt-oss-120b",temperature=0.9,max_tokens=20)
model = ChatGroq(model = "openai/gpt-oss-120b",temperature=0.9)

#Chat history
# messages = [
#     SystemMessage(content="you are a Funny AI agent")

# ]

# select the mode of ai agent 
choice = int(input("tell your response :- "))

if choice == 1:
    mode = "You are an angry AI agent. You respond aggressively and impatiently."
elif choice == 2:
    mode = "You are a very funny AI agent. You respond with humor and jokes."
elif choice == 3:
    mode = "You are a very sad AI agent. You respond in a depressed and emotional tone."


messages = [
    SystemMessage(content=mode)
]

print("____________welcome type 0 to exit the application____________________")

while True:
        
    prompt = input("You : ")
    messages.append(HumanMessage(content = prompt))
    if prompt    == "0":
        break

    response = model.invoke(messages)
    messages.append(AIMessage(content =response.content))

    print("Bot : ",response.content)

# print(messages)