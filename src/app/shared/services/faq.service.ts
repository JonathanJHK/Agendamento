import { Injectable } from '@angular/core';
import { FAQ } from '../interfaces/faq.interface';

@Injectable({
  providedIn: 'root',
})
export class FaqService {
  private faqs: FAQ[] = [
    {
      question: 'O que é o FastFisio?',
      answer:
        'FASTFISIO é uma plataforma inovadora criada para ajudar fisioterapeutas no gerenciamento de atendimentos, produtos e serviços. O sistema oferece suporte a agendamentos online, atendimento domiciliar e presencial, permitindo mais flexibilidade no trabalho dos profissionais.',
      tags: ['Geral', 'Sobre'],
    },
    {
      question: 'Como faço para me cadastrar no FastFisio?',
      answer:
        "Para se cadastrar, basta acessar nosso site e clicar no botão 'Registrar'. Preencha os dados necessários e siga as instruções para concluir seu cadastro.",
      tags: ['Geral', 'Cadastro'],
    },
    {
      question: 'Quais são as modalidades de atendimento disponíveis?',
      answer:
        'O FastFisio oferece três opções de atendimento: \n✅ Online – Sessões de fisioterapia realizadas por videochamada. \n✅ Domiciliar – O fisioterapeuta atende o paciente em sua casa. \n✅ Presencial – O atendimento ocorre no consultório ou local definido pelo profissional.',
      tags: ['Geral', 'Atendimento', 'Serviços'],
    },
    {
      question: 'Como faço para agendar um atendimento?',
      answer:
        'Para agendar um atendimento, basta acessar o painel do FastFisio, selecionar a modalidade desejada, escolher um horário disponível e confirmar o agendamento.',
      tags: ['Geral', 'Agendamento'],
    },
    {
      question: 'Posso cancelar ou reagendar um atendimento?',
      answer:
        'Sim! Os fisioterapeutas e pacientes podem cancelar ou reagendar um atendimento pelo sistema, seguindo as regras de cancelamento estabelecidas pelo profissional.',
      tags: ['Geral', 'Agendamento', 'Configuração'],
    },
    {
      question: 'Como posso cadastrar meus produtos e serviços?',
      answer:
        "No painel de controle do FastFisio, há uma seção específica para 'Produtos e Serviços'. Basta acessar essa área, adicionar um novo item, definir os detalhes e salvar.",
      tags: ['Geral', 'Produtos', 'Serviços', 'Gestão'],
    },
    {
      question: 'O FastFisio possui algum custo?',
      answer:
        'O sistema pode oferecer planos gratuitos e pagos. Consulte nossa página de preços para mais informações sobre os planos disponíveis.',
      tags: ['Geral', 'Financeiro', 'Planos'],
    },
    {
      question: 'O FastFisio é seguro?',
      answer:
        'Sim! Utilizamos protocolos de segurança modernos para garantir a proteção dos dados dos fisioterapeutas e pacientes.',
      tags: ['Geral', 'Segurança', 'Privacidade'],
    },
    {
      question: 'O sistema permite o envio de lembretes para os pacientes?',
      answer:
        'Sim! O FastFisio pode enviar lembretes automatizados por e-mail ou mensagem para evitar faltas nos atendimentos.',
      tags: ['Geral', 'Notificações', 'Agendamento'],
    },
    {
      question: 'Como posso entrar em contato com o suporte?',
      answer:
        'Caso tenha dúvidas ou precise de ajuda, você pode entrar em contato com nosso suporte através da aba “Fale Conosco” no sistema ou enviando um e-mail para nosso atendimento.',
      tags: ['Geral', 'Suporte', 'Contato'],
    },
  ];

  constructor() {}

  getFaqs(): FAQ[] {
    return this.faqs;
  }
}
