import { supabase } from './supabase'

export async function getStudents() {
  const { data, error } = await supabase
    .from('students')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error

  return data.map(student => ({
    id: student.matric_number,
    name: student.full_name,
    email: student.email || '',
    department: 'Computer Science',
    level: student.level || '100 Level',
    status: 'Active'
  }))
}

export async function createStudent(student) {
  const { data, error } = await supabase
    .from('students')
    .insert({
      matric_number: student.id,
      full_name: student.name,
      email: student.email || null,
      level: student.level
    })
    .select()
    .single()

  if (error) throw error
  return data
}

export async function updateStudent(id, student) {
  const { data, error } = await supabase
    .from('students')
    .update({
      full_name: student.name,
      email: student.email || null,
      level: student.level
    })
    .eq('matric_number', id)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteStudent(id) {
  const { error } = await supabase
    .from('students')
    .delete()
    .eq('matric_number', id)

  if (error) throw error
}
