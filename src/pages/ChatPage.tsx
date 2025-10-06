import ChatInterface from "@/components/ChatInterface";
import WeatherBar from "@/components/WeatherBar";

const ChatPage = () => {
  return (
    <div className="h-full flex flex-col p-4 max-w-6xl mx-auto">
      <WeatherBar />
      <div className="flex-1 min-h-0">
        <ChatInterface />
      </div>
    </div>
  );
};

export default ChatPage;