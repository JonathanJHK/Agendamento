import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BankProfessionalComponent } from './bank-professional.component';

describe('BankProfessionalComponent', () => {
  let component: BankProfessionalComponent;
  let fixture: ComponentFixture<BankProfessionalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BankProfessionalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(BankProfessionalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
