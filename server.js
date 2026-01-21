const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

let users = {};
let logs = {};

io.on('connection', socket => {
  let me;

  socket.on('login', u => {
    me = u.username;
    users[me] = users[me] || {
      handle: u.handle,
      color: u.color,
      mood: "CHUMMY",
      blocked: []
    };
    logs[me] ||= {};
    socket.emit('init', { users, logs: logs[me] });
    io.emit('chumroll', users);
  });

  socket.on('setMood', mood => {
    if (!me) return;
    users[me].mood = mood;
    io.emit('chumroll', users);
  });

  socket.on('block', t => {
    users[me].blocked.push(t);
  });

  socket.on('pester', ({ to, text }) => {
    if (!users[to] || users[to].blocked.includes(me)) return;

    const msg = {
      from: me,
      text,
      time: new Date().toLocaleTimeString()
    };

    logs[me][to] ||= [];
    logs[to] ||= {};
    logs[to][me] ||= [];

    logs[me][to].push(msg);
    logs[to][me].push(msg);

    socket.emit('message', { chum: to, msg });
    io.emit('message', { chum: me, msg });
  });
});

server.listen(process.env.PORT || 3000);
