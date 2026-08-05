import { TestBed } from '@angular/core/testing';

import { Boutiques } from './boutiques';

describe('Boutiques', () => {
  let service: Boutiques;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Boutiques);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
