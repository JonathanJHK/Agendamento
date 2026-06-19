import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Contact } from '../../core/model/contact-us.model';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ContactUsService {

  #http = inject(HttpClient);

  constructor() { }

  sendContact(contact : Contact) : Observable<any> {
    return this.#http.post( `${environment.sendgooUrl}/contact`, contact);
  }
}
