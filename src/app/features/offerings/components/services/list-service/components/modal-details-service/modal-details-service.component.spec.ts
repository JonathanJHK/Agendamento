import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModalDetailsServiceComponent } from './modal-details-service.component';

describe('ModalDetailsServiceComponent', () => {
  let component: ModalDetailsServiceComponent;
  let fixture: ComponentFixture<ModalDetailsServiceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModalDetailsServiceComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ModalDetailsServiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
