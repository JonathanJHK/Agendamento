import { Component, inject } from '@angular/core';
import { SharedModule } from '../../../../shared/shared.module';
import { FAQ_TAGS } from '../../../../shared/constants/faq-tag.constants';
import { FAQ } from '../../../../shared/interfaces/faq.interface';
import { FaqService } from '../../../../shared/services/faq.service';

@Component({
  selector: 'app-faq',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './faq.component.html',
  styleUrl: './faq.component.scss',
})
export class FaqComponent {
  protected faqTags = FAQ_TAGS;
  protected faqs: FAQ[] = [];

  protected selectedTag: string = 'Geral';
  protected filteredFaqs: FAQ[] = [...this.faqs];
  protected searchText: string = '';

  #faqService = inject(FaqService);

  ngOnInit(): void {
    this.faqs = this.#faqService.getFaqs();
    this.filterFaqByTag();
  }

  // Função para filtrar os FAQs de acordo com a tag selecionada
  protected filterFaqByTag(): void {
    if (!this.selectedTag || this.selectedTag.length === 0) {
      // Impede que todos os botões fiquem desmarcados
      this.selectedTag = this.faqTags[0].value; // Mantém pelo menos um selecionado
    }

    this.filteredFaqs = this.faqs.filter((faq) =>
      faq.tags.includes(this.selectedTag)
    );

    this.filterBySearch();
  }


  // Função para filtrar os FAQs de acordo com a pesquisa
  protected filterBySearch(): void {
    const search = this.searchText.toLowerCase();
    this.filteredFaqs = this.filteredFaqs.filter(
      (faq) =>
        faq.question.toLowerCase().includes(search) ||
        faq.answer.toLowerCase().includes(search) ||
        faq.tags.some((tag) => tag.toLowerCase().includes(search))
    );
  }
}
