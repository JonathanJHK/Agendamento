import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModalDetailsAppointmentComponent } from './modal-details-appointment.component';

describe('ModalDetailsAppointmentComponent', () => {
  let component: ModalDetailsAppointmentComponent;
  let fixture: ComponentFixture<ModalDetailsAppointmentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModalDetailsAppointmentComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ModalDetailsAppointmentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
