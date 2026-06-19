import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListNextAppointmentsComponent } from './list-next-appointments.component';

describe('ListNextAppointmentsComponent', () => {
  let component: ListNextAppointmentsComponent;
  let fixture: ComponentFixture<ListNextAppointmentsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListNextAppointmentsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ListNextAppointmentsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
