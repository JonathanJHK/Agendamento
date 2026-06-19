import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppointmentTypeAvailabilityComponent } from './appointment-type-availability.component';

describe('AppointmentTypeAvailabilityComponent', () => {
  let component: AppointmentTypeAvailabilityComponent;
  let fixture: ComponentFixture<AppointmentTypeAvailabilityComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppointmentTypeAvailabilityComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AppointmentTypeAvailabilityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
