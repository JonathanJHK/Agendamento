import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListNewProfessionalsComponent } from './list-new-professionals.component';

describe('ListNewProfessionalsComponent', () => {
  let component: ListNewProfessionalsComponent;
  let fixture: ComponentFixture<ListNewProfessionalsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListNewProfessionalsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ListNewProfessionalsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
