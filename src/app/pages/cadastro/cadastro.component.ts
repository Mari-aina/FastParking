import { Component } from "@angular/core";
import { FormBuilder, Validators } from "@angular/forms";
import { Router } from "@angular/router";
import { HttpService } from "src/app/services/http/http.service";

@Component({
  selector: "app-cadastro",
  templateUrl: "./cadastro.component.html",
  styleUrls: ["./cadastro.component.scss"],
})
export class CadastroComponent {
  // Variáveis que serão enviadas para o MySQL
  cli_nome: string = "";
  cli_sobrenome: string = "";
  cli_sexo: string = "";
  cli_cpf: string = "";
  cli_nascimento: string;
  cli_senha: string = "";
  cli_confirmacao: string = "";
  li_status: number = 1;

  emp_nome_empresarial: string = "";
  emp_cnpj: string = "";
  emp_cep: string = "";
  emp_endereco: string = "";
  emp_bairro: string = "";
  emp_numero: string = "";
  emp_complemento: string = "";
  emp_status: number = 1;

  est_qnt_vagas: number = 30;
  est_endereco: string = "";
  est_status: number = 1;

  isLinear = false;
  //constructor(private router: Router) {}
  formCadastro = this._formBuilder.group({
    nome: ["", Validators.required],
    sobrenome: ["", Validators.required],
    sexo: ["", Validators.required],
    sexoOutro: [""],
    nasci: ["", Validators.required],
    email: ["", Validators.required],
    cpf: ["", Validators.required],
    nome_empresa: ["", Validators.required],
    cnpj: ["", Validators.required],
    cep: ["", Validators.required],
    endereco: ["", Validators.required],
    bairro: ["", Validators.required],
    numero: ["", Validators.required],
    complemento: ["", Validators.required],
    senha: ["", Validators.required],
    confirmacao: ["", Validators.required],
  });

  dataErro: boolean = false;

  constructor(
    private _formBuilder: FormBuilder,
    private router: Router,
    private http: HttpService
  ) {}

  voltinha() {
    this.router.navigate(["login"]);
  }
  dataValidate() {
    const data = this.formCadastro.value.nasci!;
    const ano = data?.substr(4, 8);
    const dia = data?.substr(0, 2);
    const mes = data?.substr(2, 2);

    const dataString = "" + ano + "-" + mes + "-" + dia;

    const date = new Date(dataString);
    const validate =
      !isNaN(date.getTime()) &&
      date.toISOString().slice(0, 10) === dataString &&
      new Date().getFullYear() - parseInt(ano) >= 18 &&
      new Date().getFullYear() - parseInt(ano) <= 100;

    if (!validate) {
      this.dataErro = true;
      return;
    }

    this.dataErro = false;
  }

  onSubmit() {
    if (this.formCadastro.invalid) {
      return;
    }

    const postData = {
      entidade: "cliente", // Ou "empresa" ou "estacionamento" com base no que você deseja cadastrar
      // Aqui, você mapeia os campos do formulário para as chaves que correspondem ao que a rota "cadastro" espera
      cli_nome: this.formCadastro.value.nome,
      cli_sobrenome: this.formCadastro.value.sobrenome,
      cli_sexo: this.formCadastro.value.sexo,
      cli_cpf: this.formCadastro.value.cpf,
      cli_nascimento: this.formCadastro.value.nasci,
      cli_senha: this.formCadastro.value.senha,
      cli_confirmacao: this.formCadastro.value.confirmacao,
      // Repita o mapeamento para campos de empresa e estacionamento, se necessário
    };
    this.http
      .post("cadastro", postData) // Use a rota "cadastro" que você criou
      .subscribe(
        (res) => {
          console.log("Resposta do servidor:", res);
          // Redirecione ou faça qualquer outra ação necessária após o cadastro bem-sucedido
        },
        (error) => {
          // Trate os erros da solicitação se ocorrerem
          console.error("Erro na solicitação:", error);
        }
      );
  }
}
