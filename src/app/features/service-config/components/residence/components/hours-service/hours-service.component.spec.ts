import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HoursServiceComponent } from './hours-service.component';

describe('HoursServiceComponent', () => {
  let component: HoursServiceComponent;
  let fixture: ComponentFixture<HoursServiceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HoursServiceComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(HoursServiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
