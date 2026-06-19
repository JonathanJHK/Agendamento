import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModalDetailsCustomerComponent } from './modal-details-customer.component';

describe('ModalDetailsCustomerComponent', () => {
  let component: ModalDetailsCustomerComponent;
  let fixture: ComponentFixture<ModalDetailsCustomerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModalDetailsCustomerComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ModalDetailsCustomerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
