export interface OIMPerson {
  UID_Person: string;
  FirstName: string;
  LastName: string;
  DefaultEmailAddress: string;
  PhoneNumber: string;
  Description: string;
  Department: string;
  Title: string;
  CentralAccount: string;
  Password?: string;
  Manager?: string;
}
