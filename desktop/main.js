const {app,BrowserWindow,shell,Menu}=require("electron"),path=require("path");
app.commandLine.appendSwitch("autoplay-policy","no-user-gesture-required");
function win(){const w=new BrowserWindow({width:1920,height:1080,backgroundColor:"#0b0709",autoHideMenuBar:true,icon:path.join(__dirname,"app/icon.png"),
 webPreferences:{webSecurity:false,contextIsolation:true,nodeIntegration:false,preload:path.join(__dirname,"embed.js"),nodeIntegrationInSubFrames:true}}); // webSecurity aus: wie allowCrossDomain auf webOS
 Menu.setApplicationMenu(null);w.loadFile("app/index.html");
 w.webContents.setWindowOpenHandler(({url})=>{shell.openExternal(url);return{action:"deny"}});
 w.webContents.on("before-input-event",(e,i)=>{if(i.type=="keyDown"&&i.key=="F11")w.setFullScreen(!w.isFullScreen())})}
app.whenReady().then(win);app.on("window-all-closed",()=>app.quit());
