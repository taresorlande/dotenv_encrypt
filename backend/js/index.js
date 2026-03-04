import * as db from "./db.js";
import * as crypt from "./crypt.js";


export async function cadastrar_usuario(nome, email, senha) {
	const conexao = await db.conectar();

	const query = "INSERT INTO usuarios(nome, email, senha) VALUES (?, ?, ?)";
	const parametros = [
		nome,
		email,
		await crypt.criptografar(senha)
	];

	await conexao.execute(query, parametros);

	await db.desconectar(conexao);
}


export async function deletar_usuario(email, senha) {
	const conexao = await db.conectar();

	const query = "UPDATE usuarios SET deleted = TRUE WHERE email = ? AND senha = ?";
	const parametros = [
		email,
		await crypt.criptografar(senha)
	];

	const [resultado] = await conexao.execute(query, parametros);

	await db.desconectar(conexao);
}


export async function obter_usuario_por_email(email) {
	const conexao = await db.conectar();

	const query = "SELECT * FROM usuarios WHERE email = ?"
	const parametros = [email];

	const [resultado] = await conexao.execute(query, parametros);

	await db.desconectar(conexao);

	return resultado[0];
}


export async function obter_usuarios() {
	const conexao = await db.conectar();

	const query = "SELECT * FROM usuarios"
	const [resultado] = await conexao.execute(query);

	await db.desconectar(conexao);

	return resultado;
}