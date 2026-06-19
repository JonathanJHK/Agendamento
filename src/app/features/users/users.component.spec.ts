import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UsersClientsComponent } from './users-clients.component';

describe('UsersClientsComponent', () => {
  let component: UsersClientsComponent;
  let fixture: ComponentFixture<UsersClientsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UsersClientsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(UsersClientsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
