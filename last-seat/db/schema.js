import {sqliteTable,text,integer,primaryKey,uniqueIndex} from 'drizzle-orm/sqlite-core'
export const sessions=sqliteTable('sessions',{
 id:text('id').primaryKey(),start:integer('start').notNull(),count:integer('count').notNull(),duration:integer('duration').notNull(),expires:integer('expires').notNull()
})
export const bookings=sqliteTable('bookings',{
 room:text('room').notNull().references(()=>sessions.id,{onDelete:'cascade'}),
 slot:integer('slot').notNull(),owner:text('owner').notNull()
},t=>[primaryKey({columns:[t.room,t.slot]}),uniqueIndex('one_per_room').on(t.room,t.owner)])
