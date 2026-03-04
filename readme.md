# ------------------------------------------ COMO UTILIZAR ------------------------------------------ #


## Rotas GET

- `/logout`
Encerra a sessão atual.
Se não houver nenhuma sessão, retorna um erro.

- `/dashboard`
Apenas funciona quando há um usuário logado.
Não faz nada além de enviar uma mensagem de boas vindas.

- `/usuarios`
Retorna uma lista com todos os usuários cadastrados.


## Rotas POST

- `/cadastrar_usuario` {
	"nome": ?,
	"email": ?,
	"senha": ?,
}
Adiciona um novo usuário ao banco de dados.
As credencias do novo usuário podem ser utilizadas para fazer login.
O nome de um usuário não deve conter certos caracteres especiais
e não podem existir mais de um usuário com o mesmo email.

- `/login` {
	"email": ?,
	"senha" ?
}:
Cria uma nova sessão usando o usuário dono das credenciais.
Se nenhum usuário corresponde às credenciais, retorna um erro.


## Rotas DELETE

- `/usuario` {
	"email": ?,
	"senha": ?,
}
Remove um usuário logicamente do banco de dados.


# --------------------------------------------------------------------------------------------------- #
