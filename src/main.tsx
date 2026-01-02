import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { ErrorBoundary } from "./components/ErrorBoundary";

console.log("Starting application...");

const rootElement = document.getElementById("root");

if (!rootElement) {
  console.error("Root element not found!");
  document.body.innerHTML = `
    <div style="display: flex; align-items: center; justify-content: center; min-height: 100vh; font-family: sans-serif; background: white;">
      <div style="text-align: center; padding: 20px;">
        <h1 style="color: red;">Application Error</h1>
        <p>Root element not found. Please check the HTML file.</p>
        <button onclick="window.location.reload()" style="padding: 10px 20px; margin-top: 20px; cursor: pointer;">
          Refresh Page
        </button>
      </div>
    </div>
  `;
  throw new Error("Root element not found");
}

console.log("Root element found, creating React root...");

try {
  const root = createRoot(rootElement);
  console.log("React root created, rendering app...");
  
  root.render(
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
  
  console.log("App rendered successfully!");
} catch (error) {
  console.error("Failed to render app:", error);
  console.error("Error details:", error instanceof Error ? error.stack : error);
  
  rootElement.innerHTML = `
    <div style="display: flex; align-items: center; justify-content: center; min-height: 100vh; font-family: sans-serif; background: white; color: black;">
      <div style="text-align: center; padding: 20px; max-width: 600px;">
        <h1 style="color: red; margin-bottom: 20px;">Application Error</h1>
        <p style="margin-bottom: 10px;">Failed to load the application.</p>
        <pre style="background: #f5f5f5; padding: 15px; border-radius: 5px; text-align: left; overflow: auto; margin: 20px 0;">
${error instanceof Error ? error.message : String(error)}
${error instanceof Error && error.stack ? '\n' + error.stack : ''}
        </pre>
        <button onclick="window.location.reload()" style="padding: 10px 20px; margin-top: 20px; cursor: pointer; background: #007bff; color: white; border: none; border-radius: 5px;">
          Refresh Page
        </button>
      </div>
    </div>
  `;
}
