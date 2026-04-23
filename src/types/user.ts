// OIM Person entity — field names match the OIM REST API v2 schema exactly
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
}
