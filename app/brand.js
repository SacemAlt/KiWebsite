import Link from 'next/link'

export default function Brand({href='#start',onClick}){
  const Tag=href.startsWith('#')?'a':Link
  return <Tag className="brand" href={href} onClick={onClick}>
    <svg viewBox="0 0 52 42" aria-hidden="true" fill="currentColor">
      {[0,1,2].map(n=><path key={n} transform={'translate('+(-n*4)+' '+(n*12)+')'} d="M9 16C17 -5 35 13 51 0C44 23 25 4 9 16Z"/>)}
    </svg>Flusswerk
  </Tag>
}
