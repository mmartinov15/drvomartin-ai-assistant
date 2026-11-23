import "dotenv/config";
import { error } from "node:console";
import { createServer } from "node:http";

const PORT = 3000;

const server = createServer((req, res)=> {
    if(req.url === "/health" && req.method === "GET") {
        res.writeHead(200,{
            "Content-Type": "application/json; charset=utf-8",
        });

        res.end(JSON.stringify({status: "ok"}));
        return;


    }

    res.writeHead(404,{
        "Content-Type": "application/json; charset=utf-8",

    }
    );

    res.end(JSON.stringify({error:"Not found"}));
});

server.listen(PORT,"127.0.0.1",()=>{
    console.log(`AI Assistant API running on http:///127.0.0.1:${PORT}`);
});

