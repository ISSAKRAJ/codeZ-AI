import os
from openai import OpenAI
from dotenv import load_dotenv
from rich.console import Console
from rich.markdown import Markdown
from rich.panel import Panel

# Load environment variables
load_dotenv()

# Initialize Rich Console
console = Console()

def setup_client():
    api_key = os.getenv("PERPLEXITY_API_KEY")
    if not api_key:
        console.print("[bold red]Error: PERPLEXITY_API_KEY not found in .env file.[/bold red]")
        return None
    
    # Perplexity is compatible with OpenAI python client
    client = OpenAI(
        api_key=api_key,
        base_url="https://api.perplexity.ai"
    )
    return client

def main():
    console.print(Panel.fit("[bold blue]Welcome to the CS Chatbot (Powered by Perplexity)![/bold blue]\n[italic]Ask me anything about Computer Science or Browsers.[/italic]"))
    
    client = setup_client()
    if not client:
        return

    # Chat history
    messages = [
        {
            "role": "system",
            "content": (
                "You are a highly knowledgeable Computer Science expert and teaching assistant. "
                "You also specialize in Search Browsers and how the web works. "
                "Be precise and helpful."
            ),
        }
    ]

    while True:
        user_input = console.input("[bold green]You:[/bold green] ")
        
        if user_input.lower() in ['exit', 'quit', 'bye']:
            console.print("[yellow]Goodbye! Happy coding![/yellow]")
            break
        
        # Append user message
        messages.append({"role": "user", "content": user_input})
        
        console.print("[cyan]Thinking (and searching if needed)...[/cyan]")
        
        try:
            # Call Perplexity API
            # 'sonar-pro' or 'sonar' are good options. 
            # documentation often suggests 'llama-3.1-sonar-large-128k-online' for online capabilities.
            # Using a widely supported alias if possible, or the specific model name.
            # Let's use 'llama-3.1-sonar-large-128k-online' as planned.
            
            response_stream = client.chat.completions.create(
                model="sonar-pro",
                messages=messages,
                stream=False
            )
            
            bot_reply = response_stream.choices[0].message.content
            
            # Append bot reply to history
            messages.append({"role": "assistant", "content": bot_reply})
            
            console.print("[bold blue]Bot:[/bold blue]")
            console.print(Markdown(bot_reply))
            console.print("-" * 50)
            
        except Exception as e:
            console.print(f"[bold red]An error occurred:[/bold red] {str(e)}")

if __name__ == "__main__":
    main()
