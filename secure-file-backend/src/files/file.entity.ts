import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class File {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  s3Key: string;

  @Column({ nullable: true })
  sharedLink: string;

  @Column({ type: 'timestamp', nullable: true })
  expires: Date;

  @Column('simple-array', { nullable: true })
  accessLogs: string[];
}