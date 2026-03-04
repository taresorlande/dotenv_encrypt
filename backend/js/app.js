import cors from "cors";
import express from "express";
import session from "express-session";

import dotenv from "dotenv";
dotenv.config({
	path: "backend/.env",
	encoding: "utf8",
	debug: true
});

import * as index from "./index.js";
import * as crypt from "./crypt.js";


const app = express();


app.use(cors());
app.use(express.json());
app.use(session({
	secret: process.env.SESSION_SECRET,
	resave: false,
	saveUninitialized: false,
	cookie: {
		secure: false,
		maxAge: 1000 * 60 * 60 * 12
	}
}));


function autenticar(req, res, next) {
	if (req.session.user) {
		next();
	} else {
		res.status(401).send({ erro: "Acesso negado! Faça login primeiro." });
	}
}


app.post("/cadastrar_usuario", async (req, res) => {
	const { nome, email, senha } = req.body;
	if (await index.obter_usuario_por_email(email)) {
		return res.status(409).send("Usuário já existente.");
	}

	const caracteres_proibidos = "/(<|>)\\+-*=!:;${}()[]".split("");
	if (nome.split("").some(char => caracteres_proibidos.includes(char))) {
		return res.status(403).send("Caracteres proibidos detectados.");
	}

	await index.cadastrar_usuario(nome, email, senha);

	res.status(201).send("Usuário cadastrado com sucesso.");
});


app.post("/login", async (req, res) => {
	try {
		if (req.session.user) {
			return res.status(409).send({ erro: `Já logado como: ${req.session.user.nome}. Faça logout primeiro!` });
		}

		const { email, senha } = req.body;

		const usuario = await index.obter_usuario_por_email(email);
		if (!usuario) {
			return res.status(404).send({ erro: "Usuário não encontrado." });
		}

		const senha_correta = await crypt.descriptografar(senha, usuario.senha);
		if (!senha_correta) {
			return res.status(401).send({ erro: "Credenciais inválidas." });
		}

		req.session.user = { nome: usuario.nome };
		res.status(200).send({ mensagem: "Login realizado com sucesso." });
	}
	catch(err) {
		console.error("Erro capturado:", err);
		res.status(500).send({ mensagem: err.message });
	}
});


app.get("/logout", (req, res) => {
	if (!req.session.user) {
		return res.status(409).send({ erro: `Nenhum usuário logado.` });
	}

	req.session.destroy();
	res.status(200).send({ mensagem: "Sessão encerrada com sucesso." });
});


app.get("/dashboard", autenticar, (req, res) => {
	const usuario = req.session.user.nome;
	res.status(200).send(`Bem-vindo, ${usuario}!`);
});


app.get("/usuarios", async (req, res) => {
	const usuarios = await index.obter_usuarios();
	res.status(200).send(usuarios);
});


app.delete("/usuario", async (req, res) => {
	try {
		const { email, senha } = req.body;

		const usuario = await index.obter_usuario_por_email(email);
		if (!usuario) {
			return res.status(404).send({ erro: "Usuário não encontrado." });
		}


		const senha_correta = await crypt.descriptografar(senha, usuario.senha);
		if (!senha_correta) {
			return res.status(401).send({ erro: "Credenciais inválidas." });
		}

		await index.deletar_usuario(email, senha);

		req.session.destroy();
		res.status(200).send({ mensagem: "Usuário deletado com sucesso." });
	}
	catch (err) {
		console.error("Erro capturado:", err);
		res.status(500).send({ mensagem: err.message });
	}
});


const PORTA = process.env.PORTA;
const IP = process.env.IP;
app.listen(PORTA, () => {
	console.log(`O servidor está rodando em http://${IP}:${PORTA}...`);
});


